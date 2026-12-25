create schema if not exists mk;
revoke all on schema mk from public;
create table if not exists mk.records(k text primary key, v jsonb not null, created timestamptz not null default now());
alter table mk.records enable row level security;
