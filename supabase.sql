-- Jalankan di Supabase SQL Editor.
create table if not exists public.profiles (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 1 and 40),
 username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
 created_at timestamptz not null default now()
);
create table if not exists public.messages (
 id bigint generated always as identity primary key,
 username text not null,
 body text not null check (char_length(body) between 1 and 500),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.messages enable row level security;
-- Demo anon policies. For production, add rate limiting / trusted server-side identity validation.
create policy "profiles public read" on public.profiles for select to anon using (true);
create policy "profiles public create" on public.profiles for insert to anon with check (true);
-- DEMO ONLY: policy update publik memudahkan edit profil, tetapi harus diganti dengan auth/validasi identitas tepercaya sebelum produksi.
create policy "profiles public update demo" on public.profiles for update to anon using (true) with check (true);
create policy "messages public read" on public.messages for select to anon using (true);
create policy "messages public send" on public.messages for insert to anon with check (char_length(body) between 1 and 500);
alter publication supabase_realtime add table public.messages;