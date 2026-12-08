-- =============================================================================
-- Tarjeta de fidelización digital para cafeterías · Esquema inicial
--
-- Tablas: businesses, staff, staff_sessions, customers, cards, stamps, redemptions
--
-- Modelo de seguridad:
--   * Dueño  -> usuario de Supabase Auth. Lee/edita SOLO lo de su negocio vía RLS.
--   * Barista -> NO es usuario de Auth. Inicia sesión con un PIN (función
--               staff_login) y recibe un token opaco. Las acciones de barista
--               son funciones SECURITY DEFINER que validan ese token.
--   * Cliente -> sin contraseña. Su tarjeta se lee con un id público largo e
--               impredecible (función get_card).
--   Ninguna tabla es legible por el rol anon; todo lo público pasa por funciones
--   que exponen solo las columnas necesarias.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- Esquema privado para utilidades internas (no expuesto por la API REST).
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Generadores de identificadores
-- -----------------------------------------------------------------------------

-- Id público de la tarjeta: 24 caracteres URL-safe (144 bits de azar).
create or replace function private.generate_public_id()
returns text
language sql
volatile
set search_path = ''
as $$
  select translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_');
$$;

-- Código corto para tecleo manual (sin 0/O/1/I para evitar confusiones).
create or replace function private.generate_card_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := extensions.gen_random_bytes(6);
  result text := '';
begin
  for i in 0..5 loop
    result := result || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return result;
end;
$$;

-- -----------------------------------------------------------------------------
-- Tablas
-- -----------------------------------------------------------------------------

create table public.businesses (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null unique references auth.users (id) on delete cascade,
  name                text not null check (char_length(name) between 2 and 80),
  slug                text not null unique
                        check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 40),
  logo_url            text,
  color               text not null default '#6f4e37' check (color ~ '^#[0-9a-fA-F]{6}$'),
  stamps_required     int  not null default 8 check (stamps_required between 3 and 20),
  reward_text         text not null default 'Un café gratis'
                        check (char_length(reward_text) between 2 and 120),
  timezone            text not null default 'America/Mexico_City',
  country_code        text not null default '52' check (country_code ~ '^[0-9]{1,4}$'),
  winback_message     text not null default
    '¡Hola {nombre}! ☕ Te extrañamos en {negocio}. Llevas {sellos} sellos: te faltan {faltan} para {recompensa}. ¡Te esperamos!'
                        check (char_length(winback_message) <= 600),
  -- Protección contra fuerza bruta del PIN de baristas.
  pin_failed_attempts int  not null default 0,
  pin_locked_until    timestamptz,
  created_at          timestamptz not null default now()
);

comment on table public.businesses is 'Un negocio (cafetería) por dueño.';

create table public.staff (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  pin_hash    text not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
create index staff_business_idx on public.staff (business_id);

comment on table public.staff is 'Empleados (baristas). Cada uno tiene su PIN para identificar quién dio cada sello.';

create table public.staff_sessions (
  token_hash  text primary key,
  staff_id    uuid not null references public.staff (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index staff_sessions_staff_idx on public.staff_sessions (staff_id);

create table public.customers (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  -- Solo dígitos, con código de país (formato que usa wa.me). Ej: 525512345678
  whatsapp    text not null check (whatsapp ~ '^[0-9]{8,15}$'),
  birthday    date check (birthday >= date '1900-01-01'),
  created_at  timestamptz not null default now(),
  unique (business_id, whatsapp)
);
create index customers_business_created_idx on public.customers (business_id, created_at desc);

create table public.cards (
  id                uuid primary key default gen_random_uuid(),
  public_id         text not null unique default private.generate_public_id(),
  code              text not null unique default private.generate_card_code(),
  business_id       uuid not null references public.businesses (id) on delete cascade,
  customer_id       uuid not null unique references public.customers (id) on delete cascade,
  stamps_count      int  not null default 0 check (stamps_count >= 0), -- sellos del ciclo actual
  total_stamps      int  not null default 0 check (total_stamps >= 0), -- visitas históricas
  total_redemptions int  not null default 0 check (total_redemptions >= 0),
  last_stamp_at     timestamptz,
  created_at        timestamptz not null default now()
);
create index cards_business_idx on public.cards (business_id);

create table public.stamps (
  id          bigint generated always as identity primary key,
  business_id uuid not null references public.businesses (id) on delete cascade,
  card_id     uuid not null references public.cards (id) on delete cascade,
  staff_id    uuid references public.staff (id) on delete set null,
  staff_name  text not null, -- copia del nombre: el historial sobrevive aunque se borre al empleado
  created_at  timestamptz not null default now()
);
create index stamps_business_created_idx on public.stamps (business_id, created_at desc);
create index stamps_card_created_idx on public.stamps (card_id, created_at desc);

create table public.redemptions (
  id           bigint generated always as identity primary key,
  business_id  uuid not null references public.businesses (id) on delete cascade,
  card_id      uuid not null references public.cards (id) on delete cascade,
  staff_id     uuid references public.staff (id) on delete set null,
  staff_name   text not null,
  stamps_used  int  not null,
  reward_text  text not null,
  created_at   timestamptz not null default now()
);
create index redemptions_business_created_idx on public.redemptions (business_id, created_at desc);
create index redemptions_card_idx on public.redemptions (card_id);

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.businesses     enable row level security;
alter table public.staff          enable row level security;
alter table public.staff_sessions enable row level security;
alter table public.customers      enable row level security;
alter table public.cards          enable row level security;
alter table public.stamps         enable row level security;
alter table public.redemptions    enable row level security;

-- Nadie fuera de las funciones toca las sesiones de barista.
revoke all on public.staff_sessions from anon, authenticated;

-- El rol anónimo no lee ninguna tabla directamente.
revoke all on public.businesses, public.staff, public.customers, public.cards,
              public.stamps, public.redemptions from anon;

-- businesses: el dueño ve y edita solo su negocio.
create policy "dueño lee su negocio" on public.businesses
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "dueño crea su negocio" on public.businesses
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "dueño edita su negocio" on public.businesses
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "dueño borra su negocio" on public.businesses
  for delete to authenticated using (owner_id = (select auth.uid()));

-- Columnas internas de seguridad: el dueño no las cambia directamente.
revoke update on public.businesses from authenticated;
grant update (name, slug, logo_url, color, stamps_required, reward_text, timezone,
              country_code, winback_message)
  on public.businesses to authenticated;

-- staff: el dueño ve/edita/borra a su equipo. El PIN se asigna con funciones
-- (para guardarlo cifrado) y el hash no es legible.
create policy "dueño lee su equipo" on public.staff
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy "dueño edita su equipo" on public.staff
  for update to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())))
  with check (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy "dueño borra su equipo" on public.staff
  for delete to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

revoke select, insert, update on public.staff from authenticated;
grant select (id, business_id, name, active, created_at) on public.staff to authenticated;
grant update (name, active) on public.staff to authenticated;

-- customers: lectura y borrado (derecho de cancelación) por el dueño.
create policy "dueño lee sus clientes" on public.customers
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy "dueño borra sus clientes" on public.customers
  for delete to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
revoke insert, update on public.customers from authenticated;

-- cards, stamps, redemptions: solo lectura para el dueño. Se escriben con funciones.
create policy "dueño lee sus tarjetas" on public.cards
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy "dueño lee sus sellos" on public.stamps
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy "dueño lee sus canjes" on public.redemptions
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
revoke insert, update, delete on public.cards, public.stamps, public.redemptions from authenticated;

-- -----------------------------------------------------------------------------
-- Utilidades internas
-- -----------------------------------------------------------------------------

create or replace function private.normalize_phone(p_country text, p_phone text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  digits  text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  country text := regexp_replace(coalesce(p_country, ''), '[^0-9]', '', 'g');
begin
  -- Si ya trae el código de país, lo respetamos; si no, se lo anteponemos.
  if country <> '' and left(digits, length(country)) <> country then
    digits := country || digits;
  end if;
  return digits;
end;
$$;

-- Devuelve el empleado y negocio de un token de barista válido (o nada).
create or replace function private.staff_from_token(p_token text)
returns table (staff_id uuid, staff_name text, business_id uuid)
language sql
stable
set search_path = ''
as $$
  select s.id, s.name, s.business_id
  from public.staff_sessions ss
  join public.staff s on s.id = ss.staff_id and s.active
  where ss.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
    and ss.expires_at > now();
$$;

-- Estado de una tarjeta tal como lo ve el barista.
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

-- -----------------------------------------------------------------------------
-- Funciones públicas (cliente sin contraseña)
-- -----------------------------------------------------------------------------

-- Datos públicos de un negocio para su página /n/[slug].
create or replace function public.get_public_business(p_slug text)
returns table (
  id uuid, name text, slug text, logo_url text, color text,
  stamps_required int, reward_text text, country_code text
)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.name, b.slug, b.logo_url, b.color, b.stamps_required, b.reward_text, b.country_code
  from public.businesses b
  where b.slug = lower(p_slug);
$$;

-- Registro del cliente desde el QR del negocio. Si el WhatsApp ya existe en ese
-- negocio, devuelve su tarjeta (sirve para recuperarla en otro teléfono).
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
  if p_birthday is null or p_birthday < date '1900-01-01' or p_birthday > current_date then
    return jsonb_build_object('ok', false, 'error', 'cumple_invalido');
  end if;

  select c.public_id into v_public
  from public.customers cu join public.cards c on c.customer_id = cu.id
  where cu.business_id = v_business.id and cu.whatsapp = v_phone;

  if v_public is not null then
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

-- Tarjeta pública /t/[id]. Solo expone el nombre de pila del cliente.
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
      'stamps_required', b.stamps_required, 'reward_text', b.reward_text
    )
  )
  from public.cards c
  join public.customers cu on cu.id = c.customer_id
  join public.businesses b on b.id = c.business_id
  where c.public_id = p_public_id;
$$;

-- -----------------------------------------------------------------------------
-- Funciones de barista (autenticadas con token de sesión)
-- -----------------------------------------------------------------------------

create or replace function public.staff_login(p_slug text, p_pin text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_business public.businesses;
  v_staff    public.staff;
  v_token    text;
  v_expires  timestamptz := now() + interval '14 hours';
begin
  select * into v_business from public.businesses where slug = lower(p_slug) for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'negocio_no_existe');
  end if;

  if v_business.pin_locked_until is not null and v_business.pin_locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'bloqueado',
      'minutes', ceil(extract(epoch from (v_business.pin_locked_until - now())) / 60)::int);
  end if;

  select * into v_staff
  from public.staff s
  where s.business_id = v_business.id
    and s.active
    and p_pin ~ '^[0-9]{4,6}$'
    and s.pin_hash = extensions.crypt(p_pin, s.pin_hash)
  limit 1;

  if not found then
    -- 5 intentos fallidos => bloqueo de 10 minutos para todo el negocio.
    update public.businesses
       set pin_failed_attempts = case when pin_failed_attempts + 1 >= 5 then 0 else pin_failed_attempts + 1 end,
           pin_locked_until    = case when pin_failed_attempts + 1 >= 5 then now() + interval '10 minutes' else null end
     where id = v_business.id;
    return jsonb_build_object('ok', false, 'error', 'pin_incorrecto');
  end if;

  update public.businesses set pin_failed_attempts = 0, pin_locked_until = null where id = v_business.id;
  delete from public.staff_sessions where expires_at < now();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.staff_sessions (token_hash, staff_id, business_id, expires_at)
  values (encode(extensions.digest(v_token, 'sha256'), 'hex'), v_staff.id, v_business.id, v_expires);

  return jsonb_build_object('ok', true, 'token', v_token, 'expires_at', v_expires,
                            'staff_name', v_staff.name, 'business_slug', v_business.slug);
end;
$$;

create or replace function public.staff_logout(p_token text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.staff_sessions
  where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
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
      'stamps_required', b.stamps_required, 'reward_text', b.reward_text
    )
  )
  from private.staff_from_token(p_token) t
  join public.businesses b on b.id = t.business_id;
$$;

-- Busca una tarjeta por id público (lo que trae el QR) o por código corto.
create or replace function public.staff_lookup_card(p_token text, p_ref text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_staff record;
  v_card  public.cards;
  v_ref   text := btrim(coalesce(p_ref, ''));
begin
  select * into v_staff from private.staff_from_token(p_token);
  if not found then
    return jsonb_build_object('ok', false, 'error', 'sesion_invalida');
  end if;

  select * into v_card from public.cards
  where public_id = v_ref or code = upper(v_ref)
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'tarjeta_no_existe');
  end if;
  if v_card.business_id <> v_staff.business_id then
    return jsonb_build_object('ok', false, 'error', 'otro_negocio');
  end if;

  return jsonb_build_object('ok', true, 'card', private.card_state(v_card.id));
end;
$$;

-- +1 sello. Regla: máximo 1 sello por tarjeta cada 60 minutos.
create or replace function public.staff_add_stamp(p_token text, p_card_id uuid)
returns jsonb
language plpgsql
volatile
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

-- Canje de la recompensa cuando la tarjeta está completa.
create or replace function public.staff_redeem(p_token text, p_card_id uuid)
returns jsonb
language plpgsql
volatile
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

-- -----------------------------------------------------------------------------
-- Funciones del dueño
-- -----------------------------------------------------------------------------

create or replace function public.create_staff(p_business_id uuid, p_name text, p_pin text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not exists (select 1 from public.businesses where id = p_business_id and owner_id = auth.uid()) then
    return jsonb_build_object('ok', false, 'error', 'sin_permiso');
  end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4,6}$' then
    return jsonb_build_object('ok', false, 'error', 'pin_invalido');
  end if;
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 40 then
    return jsonb_build_object('ok', false, 'error', 'nombre_invalido');
  end if;
  if exists (select 1 from public.staff
             where business_id = p_business_id and active
               and pin_hash = extensions.crypt(p_pin, pin_hash)) then
    return jsonb_build_object('ok', false, 'error', 'pin_repetido');
  end if;

  insert into public.staff (business_id, name, pin_hash)
  values (p_business_id, btrim(p_name), extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.set_staff_pin(p_staff_id uuid, p_pin text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_business uuid;
begin
  select s.business_id into v_business
  from public.staff s join public.businesses b on b.id = s.business_id
  where s.id = p_staff_id and b.owner_id = auth.uid();
  if v_business is null then
    return jsonb_build_object('ok', false, 'error', 'sin_permiso');
  end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4,6}$' then
    return jsonb_build_object('ok', false, 'error', 'pin_invalido');
  end if;
  if exists (select 1 from public.staff
             where business_id = v_business and active and id <> p_staff_id
               and pin_hash = extensions.crypt(p_pin, pin_hash)) then
    return jsonb_build_object('ok', false, 'error', 'pin_repetido');
  end if;

  update public.staff set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf', 8))
  where id = p_staff_id;
  -- Cerrar las sesiones abiertas con el PIN anterior.
  delete from public.staff_sessions where staff_id = p_staff_id;

  return jsonb_build_object('ok', true);
end;
$$;

-- Al desactivar a un empleado se cierran sus sesiones.
create or replace function private.on_staff_deactivated()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.active and not new.active then
    delete from public.staff_sessions where staff_id = new.id;
  end if;
  return new;
end;
$$;

create trigger staff_deactivated
  after update of active on public.staff
  for each row execute function private.on_staff_deactivated();

-- Panel del dueño. SECURITY INVOKER: RLS garantiza que solo vea su negocio.
-- "Visita" = un sello registrado.
create or replace function public.owner_dashboard(p_business_id uuid, p_days int default 90)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz     text;
  v_since  timestamptz := now() - make_interval(days => greatest(1, least(p_days, 365)));
  v_result jsonb;
begin
  select timezone into v_tz from public.businesses where id = p_business_id;
  if v_tz is null then
    return null;
  end if;

  with
  last_visit as (
    select cu.id, cu.name, cu.whatsapp, cu.birthday, c.public_id, c.stamps_count,
           c.total_stamps, c.total_redemptions,
           coalesce(c.last_stamp_at, cu.created_at) as last_visit_at
    from public.customers cu
    join public.cards c on c.customer_id = cu.id
    where cu.business_id = p_business_id
  ),
  period_stamps as (
    select created_at at time zone v_tz as local_ts
    from public.stamps
    where business_id = p_business_id and created_at >= v_since
  )
  select jsonb_build_object(
    'period_days', greatest(1, least(p_days, 365)),
    'total_customers', (select count(*) from last_visit),
    'new_this_week', (select count(*) from public.customers
                       where business_id = p_business_id and created_at >= now() - interval '7 days'),
    'visits_this_week', (select count(*) from public.stamps
                          where business_id = p_business_id and created_at >= now() - interval '7 days'),
    'redemptions_this_month', (select count(*) from public.redemptions
                                where business_id = p_business_id and created_at >= now() - interval '30 days'),
    'visits_by_weekday', (
      select jsonb_agg(jsonb_build_object('day', d, 'visits', coalesce(n, 0)) order by d)
      from generate_series(1, 7) d
      left join (select extract(isodow from local_ts)::int as dow, count(*) as n
                 from period_stamps group by 1) x on x.dow = d
    ),
    'visits_by_hour', (
      select jsonb_agg(jsonb_build_object('hour', h, 'visits', coalesce(n, 0)) order by h)
      from generate_series(0, 23) h
      left join (select extract(hour from local_ts)::int as hr, count(*) as n
                 from period_stamps group by 1) x on x.hr = h
    ),
    'top_customers', (
      select coalesce(jsonb_agg(t), '[]'::jsonb) from (
        select id, name, whatsapp, total_stamps as visits, total_redemptions as redemptions,
               stamps_count, last_visit_at
        from last_visit
        where total_stamps > 0
        order by total_stamps desc, last_visit_at desc
        limit 20
      ) t
    ),
    'at_risk_15', (
      select coalesce(jsonb_agg(t), '[]'::jsonb) from (
        select id, name, whatsapp, stamps_count, total_stamps as visits, last_visit_at,
               (extract(epoch from now() - last_visit_at) / 86400)::int as days_since
        from last_visit
        where last_visit_at <= now() - interval '15 days' and last_visit_at > now() - interval '30 days'
        order by last_visit_at asc
        limit 300
      ) t
    ),
    'at_risk_30', (
      select coalesce(jsonb_agg(t), '[]'::jsonb) from (
        select id, name, whatsapp, stamps_count, total_stamps as visits, last_visit_at,
               (extract(epoch from now() - last_visit_at) / 86400)::int as days_since
        from last_visit
        where last_visit_at <= now() - interval '30 days'
        order by last_visit_at desc
        limit 300
      ) t
    ),
    'recent_activity', (
      select coalesce(jsonb_agg(t order by t.created_at desc), '[]'::jsonb) from (
        (select 'sello' as kind, s.created_at, s.staff_name, cu.name as customer_name
         from public.stamps s
         join public.cards c on c.id = s.card_id
         join public.customers cu on cu.id = c.customer_id
         where s.business_id = p_business_id
         order by s.created_at desc limit 15)
        union all
        (select 'canje', r.created_at, r.staff_name, cu.name
         from public.redemptions r
         join public.cards c on c.id = r.card_id
         join public.customers cu on cu.id = c.customer_id
         where r.business_id = p_business_id
         order by r.created_at desc limit 15)
        order by created_at desc
        limit 15
      ) t
    )
  ) into v_result;

  return v_result;
end;
$$;

-- -----------------------------------------------------------------------------
-- Permisos de ejecución
-- -----------------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;

grant execute on function public.get_public_business(text)                      to anon, authenticated;
grant execute on function public.register_customer(text, text, text, text, date) to anon, authenticated;
grant execute on function public.get_card(text)                                 to anon, authenticated;
grant execute on function public.staff_login(text, text)                        to anon, authenticated;
grant execute on function public.staff_logout(text)                             to anon, authenticated;
grant execute on function public.staff_session_info(text)                       to anon, authenticated;
grant execute on function public.staff_lookup_card(text, text)                  to anon, authenticated;
grant execute on function public.staff_add_stamp(text, uuid)                    to anon, authenticated;
grant execute on function public.staff_redeem(text, uuid)                       to anon, authenticated;
grant execute on function public.create_staff(uuid, text, text)                 to authenticated;
grant execute on function public.set_staff_pin(uuid, text)                      to authenticated;
grant execute on function public.owner_dashboard(uuid, int)                     to authenticated;

-- Las funciones internas (private.*) se ejecutan dentro de funciones
-- SECURITY DEFINER cuyo dueño es postgres, que conserva el permiso.
-- Los DEFAULT de las tablas sí se evalúan con el rol que inserta, pero las
-- inserciones en cards solo ocurren dentro de register_customer (postgres).

-- -----------------------------------------------------------------------------
-- Storage: logos de los negocios (bucket público, carpeta = id del negocio)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "dueño sube logo" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in
      (select id::text from public.businesses where owner_id = (select auth.uid()))
  );

create policy "dueño ve sus logos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in
      (select id::text from public.businesses where owner_id = (select auth.uid()))
  );

create policy "dueño reemplaza logo" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in
      (select id::text from public.businesses where owner_id = (select auth.uid()))
  );

create policy "dueño borra logo" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in
      (select id::text from public.businesses where owner_id = (select auth.uid()))
  );
