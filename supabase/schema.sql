create table if not exists public.saved_charts (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  chart jsonb not null,
  primary key (user_id, id)
);

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.saved_charts to authenticated;

alter table public.saved_charts enable row level security;

create policy "Users can read their own charts"
  on public.saved_charts for select
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own charts"
  on public.saved_charts for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own charts"
  on public.saved_charts for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own charts"
  on public.saved_charts for delete
  using ((select auth.uid()) = user_id);
