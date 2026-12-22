-- =============================================================================
-- El dueño también escanea tarjetas desde su panel (con su sesión, sin PIN).
-- A diferencia del equipo, puede dar varios sellos a la vez, sin la espera de
-- 60 minutos y aunque la tarjeta ya esté completa (los sellos de más quedan
-- para la siguiente vuelta al canjear).
-- =============================================================================

-- ¿El usuario en sesión es dueño de este negocio?
create or replace function private.is_owner_of(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.businesses where id = p_business_id and owner_id = (select auth.uid()));
$$;

-- Canje compartido por el equipo y el dueño. Sin p_at canjea el regalo final;
-- con p_at, el regalo intermedio de ese sello. Debe llamarse con la tarjeta ya validada.
create or replace function private.redeem_card(p_card_id uuid, p_staff_id uuid, p_staff_name text, p_at int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card     public.cards;
  v_business public.businesses;
  v_mid      jsonb;
begin
  select * into v_card from public.cards where id = p_card_id for update;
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
    values (v_card.business_id, v_card.id, p_staff_id, p_staff_name, 0, v_mid->>'text');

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
  values (v_card.business_id, v_card.id, p_staff_id, p_staff_name,
          v_business.stamps_required, v_business.reward_text);

  update public.cards
     set stamps_count      = stamps_count - v_business.stamps_required,
         total_redemptions = total_redemptions + 1,
         mid_redeemed      = '{}'
   where id = v_card.id;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

-- El canje del equipo usa la función compartida (mismo comportamiento que antes).
create or replace function public.staff_redeem(p_token text, p_card_id uuid, p_at int default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff record;
  v_card  public.cards;
begin
  select * into v_staff from private.staff_from_token(p_token);
  if not found then
    return jsonb_build_object('ok', false, 'error', 'sesion_invalida');
  end if;
  if not private.business_has_access(v_staff.business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;

  select * into v_card from public.cards where id = p_card_id;
  if not found or v_card.business_id <> v_staff.business_id then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;

  return private.redeem_card(v_card.id, v_staff.staff_id, v_staff.staff_name, p_at);
end;
$$;

-- Buscar una tarjeta del negocio por QR (public_id) o código corto.
create or replace function public.owner_lookup_card(p_business_id uuid, p_ref text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_card public.cards;
  v_ref  text := btrim(coalesce(p_ref, ''));
begin
  if not private.is_owner_of(p_business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_permiso');
  end if;

  select * into v_card from public.cards
  where public_id = v_ref or code = upper(v_ref)
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;
  if v_card.business_id <> p_business_id then
    return jsonb_build_object('ok', false, 'error', 'otro_negocio');
  end if;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

-- Dar 1 a 50 sellos de una vez, sin espera ni tope de tarjeta.
create or replace function public.owner_add_stamps(p_business_id uuid, p_card_id uuid, p_count int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card public.cards;
begin
  if not private.is_owner_of(p_business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_permiso');
  end if;
  if not private.business_has_access(p_business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;
  if p_count is null or p_count < 1 or p_count > 50 then
    return jsonb_build_object('ok', false, 'error', 'cantidad_invalida');
  end if;

  select * into v_card from public.cards where id = p_card_id for update;
  if not found or v_card.business_id <> p_business_id then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;

  insert into public.stamps (business_id, card_id, staff_id, staff_name)
  select v_card.business_id, v_card.id, null, 'Dueño'
  from generate_series(1, p_count);

  update public.cards
     set stamps_count  = stamps_count + p_count,
         total_stamps  = total_stamps + p_count,
         last_stamp_at = now()
   where id = v_card.id;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

-- Canjear (final o intermedio) desde el panel.
create or replace function public.owner_redeem(p_business_id uuid, p_card_id uuid, p_at int default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card public.cards;
begin
  if not private.is_owner_of(p_business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_permiso');
  end if;
  if not private.business_has_access(p_business_id) then
    return jsonb_build_object('ok', false, 'error', 'sin_suscripcion');
  end if;

  select * into v_card from public.cards where id = p_card_id;
  if not found or v_card.business_id <> p_business_id then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;

  return private.redeem_card(v_card.id, null, 'Dueño', p_at);
end;
$$;

revoke execute on function private.is_owner_of(uuid) from public, anon, authenticated;
revoke execute on function private.redeem_card(uuid, uuid, text, int) from public, anon, authenticated;
revoke execute on function public.owner_lookup_card(uuid, text) from public, anon;
revoke execute on function public.owner_add_stamps(uuid, uuid, int) from public, anon;
revoke execute on function public.owner_redeem(uuid, uuid, int) from public, anon;
grant execute on function public.owner_lookup_card(uuid, text) to authenticated;
grant execute on function public.owner_add_stamps(uuid, uuid, int) to authenticated;
grant execute on function public.owner_redeem(uuid, uuid, int) to authenticated;
