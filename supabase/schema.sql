-- schema.sql — ស៊ីងខ្មែរ / Sing Khmer custom-word store (Supabase)
--
-- Run once in the Supabase SQL editor (or: supabase db push).
-- Words are shared: one table, so a word added on one device shows up on the
-- translator everywhere. Writes go through the client publishable key, so RLS
-- decides who may write — the page passcode is only a UI gate, not security.
--
-- NOTE: the app uses the publishable (anon) key from the browser, so this file
-- must allow writes from `anon` unless you add Supabase Auth to the admin page.
-- The admin_users variant is documented at the bottom.

-- ---------------------------------------------------------------------
-- Table: one row per Khmer spelling
-- ---------------------------------------------------------------------
create table if not exists public.singkhmer_words (
  id         uuid primary key default gen_random_uuid(),
  kh         text not null check (kh ~ '^[\u1780-\u17d3\u17dc\u17dd]+$'),
  readable    text not null check (readable ~ '^[A-Za-z][A-Za-z'']*(?: [A-Za-z][A-Za-z'']*)*$'),
  short       text not null default '' check (short ~ '^[A-Za-z][A-Za-z'']*(?: [A-Za-z][A-Za-z'']*)*$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (kh)
);

comment on table public.singkhmer_words is
  'User-added Khmer → Sing Khmer spellings (admin page)';

-- Keep updated_at fresh on every write.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists singkhmer_words_touch on public.singkhmer_words;
create trigger singkhmer_words_touch
  before update on public.singkhmer_words
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------
alter table public.singkhmer_words enable row level security;

-- Anyone (anon key, no login) may read the dictionary: the translator runs on
-- every device and every visitor.
drop policy if exists "words are readable by everyone" on public.singkhmer_words;
create policy "words are readable by everyone"
  on public.singkhmer_words
  for select
  to anon, authenticated
  using (true);

-- Writes. The app sends the browser's publishable key, which Supabase maps to
-- the `anon` role — and there is no sign-in in the app yet — so writes are
-- granted to `anon` here. Tighten this by adding Supabase Auth to admin.html
-- and switching these policies to `to authenticated`.
drop policy if exists "admin can insert words" on public.singkhmer_words;
create policy "admin can insert words"
  on public.singkhmer_words
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "admin can update words" on public.singkhmer_words;
create policy "admin can update words"
  on public.singkhmer_words
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "admin can delete words" on public.singkhmer_words;
create policy "admin can delete words"
  on public.singkhmer_words
  for delete
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------
-- Optional: tighten writes to a real admin account.
-- Enable Supabase auth, add this table with your login's auth id, and replace
-- the three write policies above with:
--
--   create table public.admin_users (
--     id uuid primary key references auth.users(id) on delete cascade
--   );
--
--   create policy "admins can write words"
--     on public.singkhmer_words
--     for all
--     to authenticated
--     using (exists (select 1 from public.admin_users u where u.id = auth.uid()))
--     with check (exists (select 1 from public.admin_users u where u.id = auth.uid()));
-- ---------------------------------------------------------------------