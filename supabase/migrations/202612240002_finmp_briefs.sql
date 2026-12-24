-- Optional pilot storage. Only the authenticated Studio server accesses this table.
begin;
create table public.finmp_briefs (
  client_id uuid not null references public.clients(id) on delete cascade,
  brand_id text not null check(length(brand_id) between 1 and 140),
  version integer not null check(version > 0),
  payload jsonb not null check(jsonb_typeof(payload)='object' and (payload->>'version')::integer=version),
  updated_by uuid not null,
  updated_at timestamptz not null default now(),
  primary key (client_id, brand_id)
);
alter table public.finmp_briefs enable row level security;
revoke all on public.finmp_briefs from public, anon, authenticated;
grant select,insert,update on public.finmp_briefs to service_role;
commit;
