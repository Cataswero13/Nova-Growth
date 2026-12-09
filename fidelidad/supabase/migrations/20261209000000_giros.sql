-- Sellito deja de ser solo para cafeterías: cada negocio elige su giro
-- (cafetería, barbería, gimnasio…) o escribe el suyo. El giro cambia el ícono
-- de los sellos y el vocabulario de la app; la lista de giros vive en el código
-- (src/lib/niches.ts), aquí solo se valida el formato.

alter table public.businesses
  add column category text not null default 'cafeteria'
    check (category ~ '^[a-z_]{2,30}$'),
  add column category_label text
    check (category_label is null or char_length(category_label) between 2 and 40);

comment on column public.businesses.category is 'Giro del negocio (clave de src/lib/niches.ts; "otro" si lo escribió a mano).';
comment on column public.businesses.category_label is 'Nombre del giro escrito a mano cuando category = ''otro''.';

grant update (category, category_label) on public.businesses to authenticated;

-- get_public_business cambia su tipo de retorno: hay que borrarla y recrearla.
drop function if exists public.get_public_business(text);
create function public.get_public_business(p_slug text)
returns table (
  id uuid, name text, slug text, logo_url text, color text,
  stamps_required int, reward_text text, country_code text,
  category text, category_label text
)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.name, b.slug, b.logo_url, b.color, b.stamps_required, b.reward_text, b.country_code,
         b.category, b.category_label
  from public.businesses b
  where b.slug = lower(p_slug);
$$;
revoke all on function public.get_public_business(text) from public;
grant execute on function public.get_public_business(text) to anon, authenticated;

create or replace function public.get_card(p_public_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'public_id',         c.public_id,
    'code',              c.code,
    'first_name',        split_part(cu.name, ' ', 1),
    'stamps_count',      c.stamps_count,
    'total_redemptions', c.total_redemptions,
    'last_stamp_at',     c.last_stamp_at,
    'business', jsonb_build_object(
      'name', b.name, 'slug', b.slug, 'logo_url', b.logo_url, 'color', b.color,
      'stamps_required', b.stamps_required, 'reward_text', b.reward_text,
      'category', b.category, 'category_label', b.category_label
    )
  )
  from public.cards c
  join public.customers cu on cu.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  where c.public_id = p_public_id;
$$;

create or replace function public.staff_session_info(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'staff_name', t.staff_name,
    'business', jsonb_build_object(
      'name', b.name, 'slug', b.slug, 'logo_url', b.logo_url, 'color', b.color,
      'stamps_required', b.stamps_required, 'reward_text', b.reward_text,
      'category', b.category, 'category_label', b.category_label
    )
  )
  from private.staff_from_token(p_token) t
  join public.businesses b on b.id = t.business_id;
$$;
