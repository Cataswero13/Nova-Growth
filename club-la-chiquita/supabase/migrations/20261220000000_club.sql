-- Club La Chiquita · esquema inicial (multi-negocio)
--
-- Seguridad: Row Level Security activado en TODAS las tablas y sin políticas para
-- anon/authenticated. Nadie puede leer ni escribir con la clave pública: todo pasa por
-- el servidor de la app (Next.js), que valida la sesión y el rol (cliente, barista, dueño)
-- y usa la clave secreta. La regla "1 sello por día por persona" la impone además la base
-- con un índice único, aunque dos baristas toquen el botón al mismo tiempo.

create extension if not exists pgcrypto;

-- ---------- Negocios ----------
create table public.negocios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  config jsonb not null,
  creado_en timestamptz not null default now()
);

create table public.personal (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  rol text not null check (rol in ('barista', 'dueno')),
  pin_hash text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
create index personal_negocio on public.personal (negocio_id);

-- ---------- Miembros del club (clientes) ----------
create table public.miembros (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  telefono text not null check (telefono ~ '^\+[0-9]{11,15}$'),
  cumple text check (cumple ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  codigo_invitacion text not null,
  invitado_por uuid references public.miembros(id) on delete set null,
  codigo_corto text not null,
  qr_id text not null unique,
  bebida_favorita text,
  acepta_avisos boolean not null default true,
  creado_en timestamptz not null default now(),
  unique (negocio_id, telefono),
  unique (negocio_id, codigo_invitacion),
  unique (negocio_id, codigo_corto)
);

-- ---------- Sellos ----------
create table public.sellos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  tipo text not null check (tipo in ('visita', 'bono')),
  origen text not null check (origen in ('barra', 'pedido', 'bienvenida', 'invitacion', 'ajuste')),
  cantidad smallint not null default 1 check (cantidad between 1 and 3),
  tamano text check (tamano in ('chico', 'mediano', 'jumbo')),
  dia date not null, -- día local del negocio
  personal_id uuid references public.personal(id) on delete set null,
  creado_en timestamptz not null default now()
);
-- La regla de oro: máximo 1 sello de visita por persona por día.
create unique index sellos_uno_por_dia on public.sellos (miembro_id, dia) where tipo = 'visita';
create index sellos_negocio_fecha on public.sellos (negocio_id, creado_en desc);
create index sellos_miembro on public.sellos (miembro_id);

-- ---------- Premios ----------
create table public.premios (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  nombre text not null,
  descripcion text not null default '',
  origen text not null check (origen in ('tarjeta', 'cumpleanos', 'cortesia')),
  clave text not null, -- evita premios duplicados: "tarjeta:3:premio-1", "cumple:2026"
  estado text not null default 'disponible' check (estado in ('disponible', 'canjeado')),
  creado_en timestamptz not null default now(),
  canjeado_en timestamptz,
  personal_id uuid references public.personal(id) on delete set null,
  unique (miembro_id, clave)
);
create index premios_negocio on public.premios (negocio_id);

-- ---------- Pedidos ----------
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  folio text not null,
  lineas jsonb not null,
  total numeric(10, 2) not null check (total >= 0),
  recoger_en timestamptz not null,
  nota text not null default '' check (char_length(nota) <= 140),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'preparando', 'listo', 'entregado', 'cancelado')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  entregado_en timestamptz
);
create index pedidos_negocio_fecha on public.pedidos (negocio_id, creado_en desc);
create index pedidos_miembro on public.pedidos (miembro_id);

-- ---------- Avisos (bandeja del cliente) y campañas ----------
create table public.campanas (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  plantilla text not null,
  titulo text not null,
  cuerpo text not null,
  segmento jsonb not null,
  destinatarios int not null default 0,
  creado_en timestamptz not null default now()
);

create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  tipo text not null,
  titulo text not null,
  cuerpo text not null,
  enlace text,
  creado_en timestamptz not null default now(),
  leido_en timestamptz,
  campana_id uuid references public.campanas(id) on delete set null
);
create index avisos_miembro on public.avisos (miembro_id, creado_en desc);

-- ---------- Tarjetas de regalo ----------
create table public.regalos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  codigo text not null,
  monto numeric(10, 2) not null check (monto > 0),
  saldo numeric(10, 2) not null check (saldo >= 0),
  de_miembro_id uuid references public.miembros(id) on delete set null,
  de_nombre text not null,
  para_nombre text not null,
  mensaje text not null default '' check (char_length(mensaje) <= 200),
  creado_en timestamptz not null default now(),
  unique (negocio_id, codigo)
);
create table public.regalo_movimientos (
  id bigint generated always as identity primary key,
  regalo_id uuid not null references public.regalos(id) on delete cascade,
  monto numeric(10, 2) not null,
  en timestamptz not null default now(),
  personal_id uuid references public.personal(id) on delete set null
);
create index regalo_movimientos_regalo on public.regalo_movimientos (regalo_id);

-- ---------- Acceso sin contraseña (código por WhatsApp) ----------
create table public.codigos_acceso (
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  telefono text not null,
  codigo_hash text not null,
  enlace_hash text not null,
  expira timestamptz not null,
  intentos int not null default 0,
  primary key (negocio_id, telefono)
);

-- Contador para frenar fuerza bruta (PIN, códigos)
create table public.contadores (
  id bigint generated always as identity primary key,
  clave text not null,
  en timestamptz not null default now()
);
create index contadores_clave on public.contadores (clave, en);

create or replace function public.contar(p_clave text, p_ventana int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  delete from contadores where clave = p_clave and en < now() - make_interval(secs => p_ventana);
  insert into contadores (clave) values (p_clave);
  select count(*) into n from contadores where clave = p_clave;
  return n;
end $$;

-- Cobro atómico de tarjeta de regalo: solo descuenta si alcanza el saldo.
create or replace function public.cobrar_regalo(p_id uuid, p_monto numeric, p_en timestamptz, p_personal uuid)
returns setof public.regalos
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
    update regalos set saldo = saldo + p_monto
    where id = p_id and saldo + p_monto >= 0
    returning *;
  if found then
    insert into regalo_movimientos (regalo_id, monto, en, personal_id) values (p_id, p_monto, p_en, p_personal);
  end if;
end $$;

-- ---------- Seguridad ----------
alter table public.negocios enable row level security;
alter table public.personal enable row level security;
alter table public.miembros enable row level security;
alter table public.sellos enable row level security;
alter table public.premios enable row level security;
alter table public.pedidos enable row level security;
alter table public.campanas enable row level security;
alter table public.avisos enable row level security;
alter table public.regalos enable row level security;
alter table public.regalo_movimientos enable row level security;
alter table public.codigos_acceso enable row level security;
alter table public.contadores enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke execute on function public.contar(text, int) from public, anon, authenticated;
revoke execute on function public.cobrar_regalo(uuid, numeric, timestamptz, uuid) from public, anon, authenticated;
grant execute on function public.contar(text, int) to service_role;
grant execute on function public.cobrar_regalo(uuid, numeric, timestamptz, uuid) to service_role;
