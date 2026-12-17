-- Jejak Undangan: schema, row level security, storage.
-- Run once in the Supabase SQL editor, or with `supabase db push`.
--
-- How access works: the Next.js server talks to the database with the service role key and checks
-- ownership in code (src/lib/owner.ts, src/lib/manage.ts). Row level security below is the second
-- lock: a leaked anon key can read nothing, and a signed-in user can only reach their own rows.

create extension if not exists pgcrypto;

create table public.invitations (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$' and slug !~ '--'),
  title       text not null default '',
  event_type  text not null default 'wedding' check (event_type in ('wedding')),
  template_id text not null default '',
  doc         jsonb not null,
  published   boolean not null default false,
  views       integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index invitations_owner_idx on public.invitations (owner_id, updated_at desc);

create table public.guests (
  id             uuid primary key default gen_random_uuid(),
  invitation_id  uuid not null references public.invitations (id) on delete cascade,
  name           text not null check (length(name) between 1 and 120),
  phone          text check (phone ~ '^[0-9]{8,15}$'),
  "group"        text check (length("group") <= 60),
  code           text not null check (code ~ '^[a-z0-9]{4,16}$'),
  qr_token       text not null unique,
  opened_at      timestamptz,
  open_count     integer not null default 0,
  checked_in_at  timestamptz,
  created_at     timestamptz not null default now(),
  unique (invitation_id, code)
);
create index guests_invitation_idx on public.guests (invitation_id, created_at);

create table public.rsvps (
  id             uuid primary key default gen_random_uuid(),
  invitation_id  uuid not null references public.invitations (id) on delete cascade,
  guest_id       uuid references public.guests (id) on delete set null,
  name           text not null check (length(name) between 1 and 80),
  attendance     text not null check (attendance in ('hadir', 'tidak', 'ragu')),
  pax            integer not null default 1 check (pax between 0 and 20),
  message        text check (length(message) <= 500),
  created_at     timestamptz not null default now()
);
create index rsvps_invitation_idx on public.rsvps (invitation_id, created_at desc);

create table public.wishes (
  id             uuid primary key default gen_random_uuid(),
  invitation_id  uuid not null references public.invitations (id) on delete cascade,
  name           text not null check (length(name) between 1 and 80),
  message        text not null check (length(message) between 1 and 1000),
  hidden         boolean not null default false,
  created_at     timestamptz not null default now()
);
create index wishes_invitation_idx on public.wishes (invitation_id, created_at desc);

-- Counters and check-in as single statements, so two phones at the door can't race.
create function public.record_view(p_invitation uuid) returns void language sql as $$
  update public.invitations set views = views + 1 where id = p_invitation;
$$;

create function public.mark_opened(p_guest uuid) returns void language sql as $$
  update public.guests set open_count = open_count + 1, opened_at = coalesce(opened_at, now()) where id = p_guest;
$$;

create function public.check_in(p_invitation uuid, p_token text)
returns table (guest jsonb, already boolean) language plpgsql as $$
declare g public.guests;
begin
  select * into g from public.guests where invitation_id = p_invitation and qr_token = p_token for update;
  if not found then return; end if;
  if g.checked_in_at is not null then
    return query select to_jsonb(g), true;
  else
    update public.guests set checked_in_at = now() where id = g.id returning * into g;
    return query select to_jsonb(g), false;
  end if;
end $$;

revoke execute on function public.record_view(uuid), public.mark_opened(uuid), public.check_in(uuid, text) from public, anon, authenticated;

-- Row level security: owners reach their own rows; anon reaches nothing.
alter table public.invitations enable row level security;
alter table public.guests      enable row level security;
alter table public.rsvps       enable row level security;
alter table public.wishes      enable row level security;

create policy "owner manages invitations" on public.invitations
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owner manages guests" on public.guests
  for all to authenticated
  using (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

create policy "owner reads rsvps" on public.rsvps
  for select to authenticated
  using (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

create policy "owner manages wishes" on public.wishes
  for all to authenticated
  using (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

revoke all on public.invitations, public.guests, public.rsvps, public.wishes from anon;

-- Supabase projects made since 30 May 2026 grant nothing on new tables, not even to the server's own role.
grant select, insert, update, delete on public.invitations, public.guests, public.rsvps, public.wishes to service_role;
grant execute on function public.record_view(uuid), public.mark_opened(uuid), public.check_in(uuid, text) to service_role;

-- Uploaded photos, songs and clips. Public to read (they appear on public invitations);
-- writes happen only through signed upload URLs the server hands out.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/avif','image/gif',
        'audio/mpeg','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/wav',
        'video/mp4','video/webm','video/quicktime']
)
on conflict (id) do nothing;
