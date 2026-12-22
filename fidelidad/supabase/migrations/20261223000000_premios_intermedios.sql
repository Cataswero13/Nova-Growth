-- =============================================================================
-- Regalos intermedios: además del regalo final, la tarjeta puede tener hasta 3
-- regalos a mitad de camino (por ejemplo: 10 sellos, regalo en el sello 5 y
-- regalo final en el 10).
--
-- businesses.mid_rewards  [{ "at": 5, "text": "Un pan dulce" }, ...]
-- cards.mid_redeemed      sellos cuyo regalo intermedio ya se canjeó en esta
--                         vuelta de la tarjeta (se vacía al canjear el final).
-- Un regalo intermedio no detiene los sellos: si no se canjea, queda pendiente
-- hasta que se complete la tarjeta.
-- =============================================================================

alter table public.businesses
  add column if not exists mid_rewards jsonb not null default '[]'::jsonb;

alter table public.businesses drop constraint if exists businesses_mid_rewards_check;
alter table public.businesses
  add constraint businesses_mid_rewards_check
  check (jsonb_typeof(mid_rewards) = 'array' and jsonb_array_length(mid_rewards) <= 3);

alter table public.cards
  add column if not exists mid_redeemed int[] not null default '{}';

-- El dueño puede escribir sus regalos intermedios (las columnas se dan una por una).
grant insert (mid_rewards), update (mid_rewards) on public.businesses to authenticated;

-- Regalos intermedios válidos del negocio (posición dentro de la tarjeta), ordenados.
create or replace function private.mid_rewards_of(p_business public.businesses)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('at', (r->>'at')::int, 'text', r->>'text') order by (r->>'at')::int), '[]'::jsonb)
  from jsonb_array_elements(p_business.mid_rewards) r
  where jsonb_typeof(r->'at') = 'number'
    and (r->>'at')::int between 1 and p_business.stamps_required - 1
    and coalesce(btrim(r->>'text'), '') <> '';
$$;

-- Estado de la tarjeta para el equipo: se agregan los regalos intermedios.
create or replace function private.card_state(p_card_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'card_id',            c.id,
    'code',               c.code,
    'customer_name',      cu.name,
    'stamps_count',       c.stamps_count,
    'stamps_required',    b.stamps_required,
    'reward_text',        b.reward_text,
    'total_stamps',       c.total_stamps,
    'total_redemptions',  c.total_redemptions,
    'last_stamp_at',      c.last_stamp_at,
    'can_redeem',         c.stamps_count >= b.stamps_required,
    'mid_rewards',        private.mid_rewards_of(b),
    'mid_redeemed',       to_jsonb(c.mid_redeemed),
    'pending_mid', (
      select coalesce(jsonb_agg(m order by (m->>'at')::int), '[]'::jsonb)
      from jsonb_array_elements(private.mid_rewards_of(b)) m
      where (m->>'at')::int <= c.stamps_count
        and not ((m->>'at')::int = any (c.mid_redeemed))
    ),
    'minutes_to_next_stamp',
      case
        when c.last_stamp_at is null then 0
        else greatest(0, ceil(extract(epoch from (c.last_stamp_at + interval '60 minutes' - now())) / 60))::int
      end,
    'is_birthday_month',  extract(month from cu.birthday) = extract(month from (now() at time zone b.timezone))
  )
  from public.cards c
  join public.customers cu on cu.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  where c.id = p_card_id;
$$;

-- Tarjeta pública del cliente: también muestra los regalos intermedios.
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
    'mid_redeemed',      to_jsonb(c.mid_redeemed),
    'business', jsonb_build_object(
      'name', b.name, 'slug', b.slug, 'logo_url', b.logo_url, 'color', b.color,
      'stamps_required', b.stamps_required, 'reward_text', b.reward_text,
      'category', b.category, 'category_label', b.category_label,
      'review_url', b.review_url,
      'mid_rewards', private.mid_rewards_of(b)
    )
  )
  from public.cards c
  join public.customers cu on cu.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  where c.public_id = p_public_id;
$$;

-- Canje: sin p_at canjea el regalo final (como antes); con p_at canjea el
-- regalo intermedio de ese sello.
drop function if exists public.staff_redeem(text, uuid);
create or replace function public.staff_redeem(p_token text, p_card_id uuid, p_at int default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff    record;
  v_card     public.cards;
  v_business public.businesses;
  v_mid      jsonb;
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

  if p_at is not null then
    select m into v_mid
    from jsonb_array_elements(private.mid_rewards_of(v_business)) m
    where (m->>'at')::int = p_at;
    if v_mid is null then
      return jsonb_build_object('ok', false, 'error', 'premio_no_existe', 'card', private.card_state(v_card.id));
    end if;
    if v_card.stamps_count < p_at then
      return jsonb_build_object('ok', false, 'error', 'tarjeta_incompleta', 'card', private.card_state(v_card.id));
    end if;
    if p_at = any (v_card.mid_redeemed) then
      return jsonb_build_object('ok', false, 'error', 'premio_ya_canjeado', 'card', private.card_state(v_card.id));
    end if;

    insert into public.redemptions (business_id, card_id, staff_id, staff_name, stamps_used, reward_text)
    values (v_card.business_id, v_card.id, v_staff.staff_id, v_staff.staff_name, 0, v_mid->>'text');

    update public.cards
       set mid_redeemed      = array_append(mid_redeemed, p_at),
           total_redemptions = total_redemptions + 1
     where id = v_card.id;

    return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
  end if;

  if v_card.stamps_count < v_business.stamps_required then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_incompleta', 'card', private.card_state(v_card.id));
  end if;

  insert into public.redemptions (business_id, card_id, staff_id, staff_name, stamps_used, reward_text)
  values (v_card.business_id, v_card.id, v_staff.staff_id, v_staff.staff_name,
          v_business.stamps_required, v_business.reward_text);

  update public.cards
     set stamps_count      = stamps_count - v_business.stamps_required,
         total_redemptions = total_redemptions + 1,
         mid_redeemed      = '{}'
   where id = v_card.id;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

revoke execute on function public.staff_redeem(text, uuid, int) from public;
grant execute on function public.staff_redeem(text, uuid, int) to anon, authenticated;
revoke execute on function private.mid_rewards_of(public.businesses) from public, anon, authenticated;
