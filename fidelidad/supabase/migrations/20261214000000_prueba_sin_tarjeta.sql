-- =============================================================================
-- Prueba gratis sin tarjeta: al crear su negocio, el dueño tiene 30 días para
-- usar WinkCard sin poner tarjeta. Al terminar, necesita una suscripción de
-- Stripe para seguir dando sellos.
-- La prueba "de la app" se distingue porque no tiene stripe_subscription_id.
-- =============================================================================

-- Cada negocio nuevo empieza su prueba de 30 días.
create or replace function private.start_business_trial()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not new.billing_exempt and new.subscription_status is null then
    new.subscription_status := 'trialing';
    new.trial_ends_at       := now() + interval '30 days';
    new.current_period_end  := new.trial_ends_at;
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_start_trial on public.businesses;
create trigger businesses_start_trial
  before insert on public.businesses
  for each row execute function private.start_business_trial();

-- Acceso: cortesía, suscripción de Stripe vigente, o prueba de la app sin vencer.
create or replace function private.business_has_access(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- Mientras 'billing_enforced' no sea 'true' nadie se bloquea.
  select coalesce((select value <> 'true' from private.app_settings where key = 'billing_enforced'), true)
  or coalesce((
    select b.billing_exempt
        or b.subscription_status in ('active', 'past_due')
        or (b.subscription_status = 'trialing'
            and (b.stripe_subscription_id is not null or b.trial_ends_at > now()))
    from public.businesses b
    where b.id = p_business_id
  ), false);
$$;
