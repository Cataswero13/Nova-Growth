-- Enlace para pedir reseñas en Google (perfil de negocio). La tarjeta del cliente
-- lo muestra desde el 3er sello. Sin incentivos: Google prohíbe dar algo a cambio.
alter table public.businesses
  add column review_url text
    check (review_url is null or (review_url ~ '^https://' and char_length(review_url) <= 300));

grant update (review_url) on public.businesses to authenticated;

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
      'category', b.category, 'category_label', b.category_label,
      'review_url', b.review_url
    )
  )
  from public.cards c
  join public.customers cu on cu.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  where c.public_id = p_public_id;
$$;
