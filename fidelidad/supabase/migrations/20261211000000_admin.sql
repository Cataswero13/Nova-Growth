-- =============================================================================
-- Panel de administrador de Sellito (dueño de la plataforma).
-- Los administradores viven en el esquema privado: la API no los expone y solo
-- las funciones SECURITY DEFINER de abajo los consultan.
-- =============================================================================

create table private.app_admins (
  email      text primary key check (email = lower(email) and position('@' in email) > 1),
  created_at timestamptz not null default now()
);
comment on table private.app_admins is 'Correos con acceso al panel de administrador (/admin).';

-- ¿El usuario en sesión es administrador? (correo confirmado y en la lista)
create or replace function private.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join private.app_admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_app_admin();
$$;

-- Resumen de toda la plataforma: negocios, actividad y cuentas sin terminar.
create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not private.is_app_admin() then
    raise exception 'Solo administradores' using errcode = '42501';
  end if;

  with
  b as (
    select
      bz.id, bz.name, bz.slug, bz.category, bz.category_label, bz.color, bz.logo_url,
      bz.stamps_required, bz.reward_text, bz.created_at,
      (bz.review_url is not null) as has_review,
      u.email as owner_email,
      u.last_sign_in_at as owner_last_sign_in,
      (select count(*) from public.customers cu where cu.business_id = bz.id) as customers,
      (select count(*) from public.customers cu where cu.business_id = bz.id
         and cu.created_at >= now() - interval '7 days') as customers_7d,
      (select count(*) from public.stamps s where s.business_id = bz.id) as stamps_total,
      (select count(*) from public.stamps s where s.business_id = bz.id
         and s.created_at >= now() - interval '7 days') as stamps_7d,
      (select count(*) from public.stamps s where s.business_id = bz.id
         and s.created_at >= now() - interval '30 days') as stamps_30d,
      (select count(*) from public.redemptions r where r.business_id = bz.id) as redemptions,
      (select count(*) from public.staff st where st.business_id = bz.id and st.active) as staff,
      (select max(s.created_at) from public.stamps s where s.business_id = bz.id) as last_stamp_at
    from public.businesses bz
    join auth.users u on u.id = bz.owner_id
  )
  select jsonb_build_object(
    'generated_at', now(),
    'totals', jsonb_build_object(
      'businesses', (select count(*) from b),
      'new_7d', (select count(*) from b where created_at >= now() - interval '7 days'),
      'new_30d', (select count(*) from b where created_at >= now() - interval '30 days'),
      'active_7d', (select count(*) from b where stamps_7d > 0),
      'customers', (select coalesce(sum(customers), 0) from b),
      'stamps_7d', (select coalesce(sum(stamps_7d), 0) from b),
      'redemptions', (select coalesce(sum(redemptions), 0) from b)
    ),
    'businesses', (select coalesce(jsonb_agg(to_jsonb(b) order by b.created_at desc), '[]'::jsonb) from b),
    -- Se registraron pero no crearon su negocio: para darles seguimiento.
    'pending_signups', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'email', u.email,
        'created_at', u.created_at,
        'confirmed', u.email_confirmed_at is not null
      ) order by u.created_at desc), '[]'::jsonb)
      from auth.users u
      where not exists (select 1 from public.businesses bz where bz.owner_id = u.id)
    )
  ) into v_result;

  return v_result;
end;
$$;

revoke execute on function private.is_app_admin() from public, anon, authenticated;
revoke execute on function public.is_app_admin()  from public, anon, authenticated;
revoke execute on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.is_app_admin()   to authenticated;
grant execute on function public.admin_overview() to authenticated;
