-- El cumpleaños del cliente pasa a ser opcional al registrarse.
-- (La columna customers.birthday ya aceptaba null; solo cambia la validación.)

create or replace function public.register_customer(
  p_slug text, p_name text, p_country_code text, p_whatsapp text, p_birthday date
)
returns jsonb
language plpgsql
volatile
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
