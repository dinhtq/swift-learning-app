-- Synced learning progress for the Swift guide: one row per progress item.
-- Rows are never deleted by the client; an un-check writes a tombstone (deleted = true)
-- so a stale device can't resurrect the item.

create table public.progress_items (
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  kind       text not null check (kind in
             ('lesson','quiz','build_step','build_mission','card','pref')),
  key        text not null,
  value      jsonb,
  deleted    boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, key)
);

create index progress_items_pull on public.progress_items (user_id, updated_at);

alter table public.progress_items enable row level security;

create policy "own rows: read" on public.progress_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows: insert" on public.progress_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows: update" on public.progress_items
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Server-side last-write-wins: clamp future stamps, drop stale writes.
create function public.progress_items_lww() returns trigger
language plpgsql as $$
begin
  new.updated_at := least(coalesce(new.updated_at, now()), now());
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;
  end if;
  return new;
end $$;

create trigger progress_items_lww before insert or update
  on public.progress_items for each row execute function public.progress_items_lww();
