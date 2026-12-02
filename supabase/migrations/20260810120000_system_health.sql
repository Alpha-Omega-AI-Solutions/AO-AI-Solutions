-- ============================================================
-- FILE: 20260810120000_system_health.sql
-- PURPOSE: Backend health-monitoring table + heartbeat RPC.
-- Keeps the AOAI Supabase project active with a real daily
-- server-side operation and gives us an observable heartbeat.
-- ============================================================

create table if not exists public.system_health (
    id uuid primary key default gen_random_uuid(),
    service text not null unique,
    status text not null default 'unknown',
    last_checked_at timestamptz,
    last_success_at timestamptz,
    last_error_at timestamptz,
    last_error_message text,
    check_count bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

insert into public.system_health (service, status, last_checked_at)
values ('aoai-web', 'unknown', now())
on conflict (service) do nothing;

alter table public.system_health enable row level security;

-- No anon/public policies are created: this table is written only
-- through the SECURITY DEFINER RPC below, called from the server-side
-- (service-role) health check route. Anon and authenticated clients
-- get no direct select/insert/update/delete access.

create or replace function public.record_system_heartbeat(p_service text)
returns public.system_health
language plpgsql
security definer
set search_path = public
as $$
declare
    result public.system_health;
begin
    insert into public.system_health (
        service, status, last_checked_at, last_success_at, check_count, updated_at
    )
    values (
        p_service, 'healthy', now(), now(), 1, now()
    )
    on conflict (service)
    do update set
        status = 'healthy',
        last_checked_at = now(),
        last_success_at = now(),
        last_error_message = null,
        check_count = public.system_health.check_count + 1,
        updated_at = now()
    returning * into result;

    return result;
end;
$$;

-- SECURITY DEFINER runs as the function owner regardless of caller,
-- so execution is restricted to the service role used by the
-- server-side health check. It is not granted to anon/authenticated.
revoke all on function public.record_system_heartbeat(text) from public;
revoke all on function public.record_system_heartbeat(text) from anon;
revoke all on function public.record_system_heartbeat(text) from authenticated;
grant execute on function public.record_system_heartbeat(text) to service_role;
