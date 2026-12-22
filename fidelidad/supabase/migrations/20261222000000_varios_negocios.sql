-- =============================================================================
-- Varios negocios por cuenta: un mismo dueño puede dar de alta, por ejemplo,
-- su cafetería y su barbería, y cambiar entre ellas desde el panel.
-- Las políticas de seguridad ya filtran por "negocios de este dueño", así que
-- solo hay que quitar la regla de un negocio por cuenta. Cada negocio sigue con
-- sus propios clientes, equipo, QR, prueba gratis y suscripción.
-- =============================================================================

alter table public.businesses drop constraint if exists businesses_owner_id_key;

-- La regla única servía de índice para las políticas (owner_id = auth.uid()).
create index if not exists businesses_owner_id_idx on public.businesses (owner_id);
