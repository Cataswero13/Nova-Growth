-- =============================================================================
-- Datos de prueba
--
--   Dueño:     demo@cafe.mx / cafe1234
--   Negocio:   "Café La Esquina"  ->  /n/cafe-demo
--   Baristas:  Ana (PIN 1234) · Luis (PIN 5678) · Sofía (PIN 2468)
--   Tarjetas fijas para probar:
--     /t/demo-maria-7-de-8      (7 de 8, lista para +1 sello)
--     /t/demo-jorge-completa    (8 de 8, lista para canjear)
--   + 80 clientes con ~10 semanas de historial (incluye clientes "en riesgo").
--
-- Se ejecuta solo con `supabase db reset` (local). En un proyecto en la nube
-- puedes pegarlo en el SQL Editor UNA vez, después de las migraciones.
-- =============================================================================

do $$
declare
  v_user     constant uuid := '11111111-1111-4111-8111-111111111111';
  v_business constant uuid := '22222222-2222-4222-8222-222222222222';
  v_tz       constant text := 'America/Mexico_City';
  v_staff    uuid[];
  v_names    text[] := array[
    'Ana', 'Carlos', 'Fernanda', 'Diego', 'Valeria', 'Javier', 'Sofía', 'Miguel', 'Camila', 'Andrés',
    'Daniela', 'Ricardo', 'Mariana', 'Luis', 'Paola', 'Emilio', 'Regina', 'Santiago', 'Ximena', 'Héctor',
    'Lucía', 'Rodrigo', 'Alejandra', 'Pablo', 'Renata', 'Tomás', 'Natalia', 'Gabriel', 'Isabel', 'Óscar'];
  v_last     text[] := array[
    'García', 'Hernández', 'López', 'Martínez', 'González', 'Pérez', 'Rodríguez', 'Sánchez', 'Ramírez',
    'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Reyes', 'Jiménez', 'Torres', 'Díaz', 'Ruiz', 'Mendoza'];
  v_hours    int[] := array[7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 11, 12, 13, 13, 14, 15, 16, 16, 17, 17, 17, 18, 19, 20];
  v_customer uuid;
  v_card     uuid;
  v_created  timestamptz;
  v_last_at  timestamptz;
  v_profile  float;
  v_visits   int;
  v_span     float;
  v_ts       timestamptz;
  v_local    timestamp;
  v_count    int;
  v_staff_i  int;
begin
  perform setseed(0.42);

  -- Usuario dueño (Supabase Auth)
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_user, 'authenticated', 'authenticated',
    'demo@cafe.mx', extensions.crypt('cafe1234', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"name":"Dueño demo"}', now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_user, v_user::text,
          jsonb_build_object('sub', v_user::text, 'email', 'demo@cafe.mx', 'email_verified', true),
          'email', now(), now(), now());

  -- Negocio
  insert into public.businesses (id, owner_id, name, slug, color, stamps_required, reward_text, timezone, country_code, created_at)
  values (v_business, v_user, 'Café La Esquina', 'cafe-demo', '#7c4a2d', 8, 'Un café americano o latte gratis',
          v_tz, '52', now() - interval '120 days');

  -- Equipo
  insert into public.staff (business_id, name, pin_hash) values
    (v_business, 'Ana',   extensions.crypt('1234', extensions.gen_salt('bf', 8))),
    (v_business, 'Luis',  extensions.crypt('5678', extensions.gen_salt('bf', 8))),
    (v_business, 'Sofía', extensions.crypt('2468', extensions.gen_salt('bf', 8)));
  select array_agg(id order by name) into v_staff from public.staff where business_id = v_business;

  -- Clientes con historial
  for i in 1..80 loop
    v_profile := random();

    if v_profile < 0.12 then          -- nuevos esta semana
      v_created := now() - (random() * 6 + 0.2) * interval '1 day';
      v_last_at := now() - random() * (now() - v_created) * 0.5;
      v_visits  := 1 + floor(random() * 2)::int;
    elsif v_profile < 0.32 then       -- en riesgo: 15 a 29 días sin venir
      v_created := now() - (40 + random() * 80) * interval '1 day';
      v_last_at := now() - (15.5 + random() * 13) * interval '1 day';
      v_visits  := 2 + floor(random() * 10)::int;
    elsif v_profile < 0.47 then       -- en riesgo: 30+ días sin venir
      v_created := now() - (60 + random() * 60) * interval '1 day';
      v_last_at := now() - (31 + random() * 25) * interval '1 day';
      v_visits  := 1 + floor(random() * 8)::int;
    else                              -- activos
      v_created := now() - (14 + random() * 100) * interval '1 day';
      v_last_at := now() - random() * 10 * interval '1 day';
      v_visits  := 3 + floor(power(random(), 1.6) * 28)::int;
    end if;

    v_span   := greatest(extract(epoch from (v_last_at - v_created)) / 86400, 0);
    v_visits := least(v_visits, floor(v_span)::int + 1);

    insert into public.customers (business_id, name, whatsapp, birthday, created_at)
    values (
      v_business,
      v_names[1 + floor(random() * array_length(v_names, 1))::int] || ' ' ||
        v_last[1 + floor(random() * array_length(v_last, 1))::int],
      '5255' || lpad((10000000 + i * 7919 % 89999999)::text, 8, '0'),
      date '1975-01-01' + (random() * 11000)::int,
      v_created
    ) returning id into v_customer;

    insert into public.cards (business_id, customer_id, created_at)
    values (v_business, v_customer, v_created)
    returning id into v_card;

    -- Una visita por día como máximo, repartidas entre el registro y la última visita.
    v_count := 0;
    for k in 0..(v_visits - 1) loop
      v_ts := case when v_visits = 1 then v_last_at
                   else v_created + (v_last_at - v_created) * (k::float / (v_visits - 1)) end;
      v_local := date_trunc('day', v_ts at time zone v_tz)
                 + make_interval(hours => v_hours[1 + floor(random() * array_length(v_hours, 1))::int],
                                 mins  => floor(random() * 60)::int);
      v_ts := v_local at time zone v_tz;
      if v_ts > now() then
        v_ts := now() - interval '2 hours';
      end if;

      v_staff_i := 1 + floor(random() * 3)::int;
      insert into public.stamps (business_id, card_id, staff_id, staff_name, created_at)
      select v_business, v_card, s.id, s.name, v_ts from public.staff s where s.id = v_staff[v_staff_i];
      v_count := v_count + 1;

      -- Cada 8 sellos, la siguiente visita canjea la recompensa.
      if v_count % 8 = 0 then
        insert into public.redemptions (business_id, card_id, staff_id, staff_name, stamps_used, reward_text, created_at)
        select v_business, v_card, s.id, s.name, 8, 'Un café americano o latte gratis', v_ts + interval '3 minutes'
        from public.staff s where s.id = v_staff[v_staff_i];
      end if;
    end loop;

    update public.cards c
       set total_stamps      = v_count,
           total_redemptions = v_count / 8,
           stamps_count      = v_count % 8,
           last_stamp_at     = (select max(created_at) from public.stamps where card_id = v_card)
     where c.id = v_card;
  end loop;

  -- Tarjetas fijas para probar el flujo del barista
  insert into public.customers (id, business_id, name, whatsapp, birthday, created_at) values
    ('33333333-3333-4333-8333-333333333331', v_business, 'María Demo', '525500000001', '1992-06-15', now() - interval '40 days'),
    ('33333333-3333-4333-8333-333333333332', v_business, 'Jorge Demo', '525500000002', '1988-11-02', now() - interval '60 days');

  insert into public.cards (business_id, customer_id, public_id, code, stamps_count, total_stamps, last_stamp_at, created_at) values
    (v_business, '33333333-3333-4333-8333-333333333331', 'demo-maria-7-de-8',   'MARIA7', 7, 7,
     now() - interval '2 days', now() - interval '40 days'),
    (v_business, '33333333-3333-4333-8333-333333333332', 'demo-jorge-completa', 'JORGE8', 8, 8,
     now() - interval '1 day',  now() - interval '60 days');

  insert into public.stamps (business_id, card_id, staff_id, staff_name, created_at)
  select v_business, c.id, v_staff[1 + (g % 3)], (select name from public.staff where id = v_staff[1 + (g % 3)]),
         c.last_stamp_at - (g * interval '4 days')
  from public.cards c
  cross join lateral generate_series(0, c.stamps_count - 1) g
  where c.public_id in ('demo-maria-7-de-8', 'demo-jorge-completa');
end;
$$;
