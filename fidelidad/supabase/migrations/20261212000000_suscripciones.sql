-- =============================================================================
-- Suscripciones con Stripe: $500 MXN al mes con 30 días de prueba.
-- Stripe es la fuente de verdad; su webhook copia el estado aquí con
-- public.billing_sync(), protegida por un token que solo conoce el servidor.
-- Sin suscripción vigente el negocio no puede dar sellos, canjear ni registrar
-- clientes nuevos (las tarjetas que ya existen se siguen viendo).
-- =============================================================================

alter table public.businesses
  add column billing_exempt         boolean not null default false,
  add column subscription_status    text check (subscription_status in
    ('trialing', 'active', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused')),
  add column trial_ends_at          timestamptz,
  add column current_period_end     timestamptz,
  add column cancel_at_period_end   boolean not null default false,
  add column stripe_customer_id     text unique,
  add column stripe_subscription_id text unique;

comment on column public.businesses.billing_exempt is 'Cortesía: no paga suscripción (lo decide el administrador).';

-- Los negocios creados antes del cobro quedan como cortesía; el administrador
-- puede quitársela desde /admin.
update public.businesses set billing_exempt = true;

-- El dueño solo puede escribir sus datos de negocio, nunca los de cobro ni los
-- contadores de seguridad del PIN.
revoke insert on public.businesses from authenticated;
grant insert (owner_id, name, slug, logo_url, color, stamps_required, reward_text, timezone, country_code,
              winback_message, category, category_label, review_url)
  on public.businesses to authenticated;

-- Ajustes privados del servidor (hash del token del webhook).
create table private.app_settings (
  key   text primary key,
  value text not null
);

create or replace function private.business_has_access(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- Mientras 'billing_enforced' no sea 'true' nadie se bloquea (sirve para activar
  -- el cobro hasta que la app ya muestre la página de suscripción).
  select coalesce((select value <> 'true' from private.app_settings where key = 'billing_enforced'), true)
  or coalesce((
    select b.billing_exempt or b.subscription_status in ('trialing', 'active', 'past_due')
    from public.businesses b
    where b.id = p_business_id
  ), false);
$$;

-- -----------------------------------------------------------------------------
-- Webhook de Stripe → estado de la suscripción
-- -----------------------------------------------------------------------------
create or replace function public.billing_sync(
  p_token                  text,
  p_business_id            uuid,
  p_customer_id            text,
  p_subscription_id        text,
  p_status                 text,
  p_trial_ends_at          timestamptz,
  p_current_period_end     timestamptz,
  p_cancel_at_period_end   boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
begin
  select value into v_hash from private.app_settings where key = 'billing_sync_token_sha256';
  if v_hash is null or p_token is null
     or encode(extensions.digest(p_token, 'sha256'), 'hex') <> v_hash then
    raise exception 'Token inválido' using errcode = '42501';
  end if;

  update public.businesses
     set stripe_customer_id     = coalesce(p_customer_id, stripe_customer_id),
         stripe_subscription_id = coalesce(p_subscription_id, stripe_subscription_id),
         subscription_status    = p_status,
         trial_ends_at          = p_trial_ends_at,
         current_period_end     = p_current_period_end,
         cancel_at_period_end   = coalesce(p_cancel_at_period_end, false)
   where id = p_business_id
     -- Un evento de una suscripción vieja no pisa a la nueva.
     and (stripe_subscription_id is null or p_subscription_id is null or stripe_subscription_id = p_subscription_id
          or p_status in ('trialing', 'active', 'past_due'));

  return jsonb_build_object('ok', found);
end;
$$;

-- -----------------------------------------------------------------------------
-- Administrador: dar o quitar cortesía
-- -----------------------------------------------------------------------------
create or replace function public.admin_set_billing_exempt(p_business_id uuid, p_exempt boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_app_admin() then
    raise exception 'Solo administradores' using errcode = '42501';
  end if;
  update public.businesses set billing_exempt = coalesce(p_exempt, false) where id = p_business_id;
  return found;
end;
$$;

-- -----------------------------------------------------------------------------
-- Sin suscripción: no se dan sellos, no se canjea, no se registran clientes nuevos
-- -----------------------------------------------------------------------------
create or replace function public.staff_add_stamp(p_token text, p_card_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff    record;
  v_card     public.cards;
  v_required int;
begin
  select * into v_staff from private.staff_from_token(p_token);
  if not found then
    return jsonb_build_object('ok', false, 'error', 'sesion_invalida');
  end if;
  if not private.business_has_access(v_staff.business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;

  -- Bloqueo de fila: dos toques simultáneos no pueden dar dos sellos.
  select * into v_card from public.cards where id = p_card_id for update;
  if not found or v_card.business_id <> v_staff.business_id then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;

  select stamps_required into v_required from public.businesses where id = v_card.business_id;

  if v_card.stamps_count >= v_required then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_llena', 'card', private.card_state(v_card.id));
  end if;

  if v_card.last_stamp_at is not null and v_card.last_stamp_at > now() - interval '60 minutes' then
    return jsonb_build_object('ok', false, 'error', 'espera', 'card', private.card_state(v_card.id));
  end if;

  insert into public.stamps (business_id, card_id, staff_id, staff_name)
  values (v_card.business_id, v_card.id, v_staff.staff_id, v_staff.staff_name);

  update public.cards
     set stamps_count  = stamps_count + 1,
         total_stamps  = total_stamps + 1,
         last_stamp_at = now()
   where id = v_card.id;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

create or replace function public.staff_redeem(p_token text, p_card_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff    record;
  v_card     public.cards;
  v_business public.businesses;
begin
  select * into v_staff from private.staff_from_token(p_token);
  if not found then
    return jsonb_build_object('ok', false, 'error', 'sesion_invalida');
  end if;
  if not private.business_has_access(v_staff.business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;

  select * into v_card from public.cards where id = p_card_id for update;
  if not found or v_card.business_id <> v_staff.business_id then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;

  select * into v_business from public.businesses where id = v_card.business_id;

  if v_card.stamps_count < v_business.stamps_required then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_incompleta', 'card', private.card_state(v_card.id));
  end if;

  insert into public.redemptions (business_id, card_id, staff_id, staff_name, stamps_used, reward_text)
  values (v_card.business_id, v_card.id, v_staff.staff_id, v_staff.staff_name,
          v_business.stamps_required, v_business.reward_text);

  update public.cards
     set stamps_count      = stamps_count - v_business.stamps_required,
         total_redemptions = total_redemptions + 1
   where id = v_card.id;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

create or replace function public.register_customer(p_slug text, p_name text, p_country_code text, p_whatsapp text, p_birthday date)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_business public.businesses;
  v_phone    text;
  v_name     text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_customer uuid;
  v_public   text;
begin
  select * into v_business from public.businesses where slug = lower(p_slug);
  if not found then
    return jsonb_build_object('ok', false, 'error', 'negocio_no_existe');
  end if;

  v_phone := private.normalize_phone(p_country_code, p_whatsapp);
  if v_phone !~ '^[0-9]{8,15}$' then
    return jsonb_build_object('ok', false, 'error', 'whatsapp_invalido');
  end if;
  if char_length(v_name) < 1 or char_length(v_name) > 80 then
    return jsonb_build_object('ok', false, 'error', 'nombre_invalido');
  end if;
  if p_birthday is not null and (p_birthday < date '1900-01-01' or p_birthday > current_date) then
    return jsonb_build_object('ok', false, 'error', 'cumple_invalido');
  end if;

  select c.public_id into v_public
  from public.customers cu join public.cards c on c.customer_id = cu.id
  where cu.business_id = v_business.id and cu.whatsapp = v_phone;

  if v_public is not null then
    -- Si antes no dio su cumpleaños y ahora sí, lo guardamos.
    if p_birthday is not null then
      update public.customers
         set birthday = p_birthday
       where business_id = v_business.id and whatsapp = v_phone and birthday is null;
    end if;
    return jsonb_build_object('ok', true, 'public_id', v_public, 'existing', true);
  end if;

  -- Quien ya tenía tarjeta la recupera siempre; las nuevas requieren suscripción.
  if not private.business_has_access(v_business.id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;

  insert into public.customers (business_id, name, whatsapp, birthday)
  values (v_business.id, v_name, v_phone, p_birthday)
  returning id into v_customer;

  insert into public.cards (business_id, customer_id)
  values (v_business.id, v_customer)
  returning public_id into v_public;

  return jsonb_build_object('ok', true, 'public_id', v_public, 'existing', false);
exception
  when unique_violation then
    -- Doble envío simultáneo del formulario: devolvemos la tarjeta ya creada.
    select c.public_id into v_public
    from public.customers cu join public.cards c on c.customer_id = cu.id
    where cu.business_id = v_business.id and cu.whatsapp = v_phone;
    return jsonb_build_object('ok', v_public is not null, 'public_id', v_public, 'existing', true);
end;
$$;

-- -----------------------------------------------------------------------------
-- Panel de administrador: datos de cobro de cada negocio
-- -----------------------------------------------------------------------------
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
      bz.billing_exempt, bz.subscription_status, bz.trial_ends_at, bz.current_period_end,
      bz.cancel_at_period_end,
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
      'redemptions', (select coalesce(sum(redemptions), 0) from b),
      'paying', (select count(*) from b where not billing_exempt and subscription_status in ('active', 'past_due')),
      'trialing', (select count(*) from b where not billing_exempt and subscription_status = 'trialing')
    ),
    'businesses', (select coalesce(jsonb_agg(to_jsonb(b) order by b.created_at desc), '[]'::jsonb) from b),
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

revoke execute on function private.business_has_access(uuid) from public, anon, authenticated;
revoke execute on function public.billing_sync(text, uuid, text, text, text, timestamptz, timestamptz, boolean)
  from public, anon, authenticated;
revoke execute on function public.admin_set_billing_exempt(uuid, boolean) from public, anon, authenticated;
grant execute on function public.billing_sync(text, uuid, text, text, text, timestamptz, timestamptz, boolean)
  to anon, authenticated;
grant execute on function public.admin_set_billing_exempt(uuid, boolean) to authenticated;
