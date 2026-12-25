-- Límites de velocidad para el registro de clientes y el PIN del equipo.
--
-- La app manda la IP del visitante (p_ip). Con ella:
--   * registro: máximo 10 intentos por minuto por IP.
--   * PIN: máximo 10 intentos por minuto por IP, y bloqueos que crecen por
--     negocio + IP (5 fallos => 10 min, luego 1 h, luego 1 día). Así quien
--     adivina solo se bloquea a sí mismo, no al equipo que atiende en el local.
--   * Además queda un bloqueo general del negocio (20 fallos => 10 min) por si
--     el ataque viene de muchas IPs a la vez.
--
-- Cuando la app ya use la llave secreta del servidor, la migración
-- 20261226000001_limites_sin_anon.sql quita el permiso público de estas dos
-- funciones, para que nadie pueda llamarlas sin pasar por la app.

-- -----------------------------------------------------------------------------
-- Contador por ventana de tiempo
-- -----------------------------------------------------------------------------
create table if not exists private.rate_limits (
  key          text primary key,
  window_start timestamptz not null,
  hits         int not null
);

-- true = permitido. Cuenta el intento aunque luego falle por otra razón.
create or replace function private.rate_limit_ok(p_key text, p_max int, p_window interval)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_hits int;
begin
  insert into private.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits         = case when r.window_start < now() - p_window then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - p_window then now() else r.window_start end
  returning hits into v_hits;

  -- Limpieza ocasional de ventanas viejas.
  if random() < 0.01 then
    delete from private.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_max;
end;
$$;

-- IP válida (v4 o v6) o null; nunca confiamos en texto libre como llave.
create or replace function private.clean_ip(p_ip text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_ip is null or btrim(p_ip) = '' then return null; end if;
  return host(btrim(p_ip)::inet);
exception when others then
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- Bloqueos del PIN por negocio + IP
-- -----------------------------------------------------------------------------
create table if not exists private.pin_guard (
  business_id  uuid not null references public.businesses (id) on delete cascade,
  ip           text not null,
  fails        int not null default 0,
  lockouts     int not null default 0,
  locked_until timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (business_id, ip)
);

-- -----------------------------------------------------------------------------
-- staff_login con IP
-- -----------------------------------------------------------------------------
drop function if exists public.staff_login(text, text);

create or replace function public.staff_login(p_slug text, p_pin text, p_ip text default null)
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
  v_ip       text := private.clean_ip(p_ip);
  v_guard    private.pin_guard;
  v_lock     interval;
begin
  if v_ip is not null and not private.rate_limit_ok('pin:' || v_ip, 10, interval '1 minute') then
    return jsonb_build_object('ok', false, 'error', 'bloqueado', 'minutes', 1);
  end if;

  select * into v_business from public.businesses where slug = lower(p_slug) for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'negocio_no_existe');
  end if;

  if v_business.pin_locked_until is not null and v_business.pin_locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'bloqueado',
      'minutes', ceil(extract(epoch from (v_business.pin_locked_until - now())) / 60)::int);
  end if;

  if v_ip is not null then
    select * into v_guard from private.pin_guard where business_id = v_business.id and ip = v_ip for update;
    if found and v_guard.locked_until is not null and v_guard.locked_until > now() then
      return jsonb_build_object('ok', false, 'error', 'bloqueado',
        'minutes', ceil(extract(epoch from (v_guard.locked_until - now())) / 60)::int);
    end if;
  end if;

  select * into v_staff
  from public.staff s
  where s.business_id = v_business.id
    and s.active
    and p_pin ~ '^[0-9]{4,6}$'
    and s.pin_hash = extensions.crypt(p_pin, s.pin_hash)
  limit 1;

  if not found then
    if v_ip is not null then
      -- Un día sin bloqueos borra el historial de esa IP.
      insert into private.pin_guard as g (business_id, ip, fails, lockouts, updated_at)
      values (v_business.id, v_ip, 0, 0, now())
      on conflict (business_id, ip) do update
        set lockouts = case when g.updated_at < now() - interval '1 day' then 0 else g.lockouts end,
            fails    = case when g.updated_at < now() - interval '1 day' then 0 else g.fails end
      returning * into v_guard;

      if v_guard.fails + 1 >= 5 then
        v_lock := case v_guard.lockouts when 0 then interval '10 minutes' when 1 then interval '1 hour' else interval '1 day' end;
        update private.pin_guard
           set fails = 0, lockouts = lockouts + 1, locked_until = now() + v_lock, updated_at = now()
         where business_id = v_business.id and ip = v_ip;
      else
        update private.pin_guard
           set fails = fails + 1, updated_at = now()
         where business_id = v_business.id and ip = v_ip;
      end if;
    end if;

    -- Bloqueo general del negocio: 20 fallos (5 si no sabemos la IP) => 10 minutos.
    update public.businesses
       set pin_failed_attempts = case when pin_failed_attempts + 1 >= (case when v_ip is null then 5 else 20 end)
                                      then 0 else pin_failed_attempts + 1 end,
           pin_locked_until    = case when pin_failed_attempts + 1 >= (case when v_ip is null then 5 else 20 end)
                                      then now() + interval '10 minutes' else null end
     where id = v_business.id;
    return jsonb_build_object('ok', false, 'error', 'pin_incorrecto');
  end if;

  update public.businesses set pin_failed_attempts = 0, pin_locked_until = null where id = v_business.id;
  if v_ip is not null then
    delete from private.pin_guard where business_id = v_business.id and ip = v_ip;
  end if;
  delete from public.staff_sessions where expires_at < now();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.staff_sessions (token_hash, staff_id, business_id, expires_at)
  values (encode(extensions.digest(v_token, 'sha256'), 'hex'), v_staff.id, v_business.id, v_expires);

  return jsonb_build_object('ok', true, 'token', v_token, 'expires_at', v_expires,
                            'staff_name', v_staff.name, 'business_slug', v_business.slug);
end;
$$;

-- -----------------------------------------------------------------------------
-- register_customer con IP
-- -----------------------------------------------------------------------------
drop function if exists public.register_customer(text, text, text, text, date);

create or replace function public.register_customer(
  p_slug text, p_name text, p_country_code text, p_whatsapp text, p_birthday date, p_ip text default null
)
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
  v_ip       text := private.clean_ip(p_ip);
begin
  if v_ip is not null and not private.rate_limit_ok('reg:' || v_ip, 10, interval '1 minute') then
    return jsonb_build_object('ok', false, 'error', 'demasiados_registros');
  end if;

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

-- Mismos permisos que antes (la app de producción sigue funcionando mientras
-- se publica la nueva versión). Los quita la siguiente migración.
revoke all on function public.staff_login(text, text, text) from public;
revoke all on function public.register_customer(text, text, text, text, date, text) from public;
grant execute on function public.staff_login(text, text, text) to anon, authenticated, service_role;
grant execute on function public.register_customer(text, text, text, text, date, text) to anon, authenticated, service_role;
