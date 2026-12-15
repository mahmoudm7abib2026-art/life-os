-- اختياري: استخدم هذا الملف في Supabase SQL Editor إذا أردت مزامنة البيانات سحابياً

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  amount numeric not null,
  currency text check (currency in ('SAR', 'EGP')) not null,
  type text check (type in ('income', 'expense')) not null,
  category text not null,
  created_at timestamptz default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  streak int default 0,
  last_completed_date date
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  category text not null,
  progress int default 0 check (progress >= 0 and progress <= 100)
);

create table if not exists public.documents_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  expiry_date date not null
);

alter table public.transactions enable row level security;
alter table public.habits enable row level security;
alter table public.goals enable row level security;
alter table public.documents_reminders enable row level security;

create policy "Users manage own transactions" on public.transactions
  for all using (auth.uid() = user_id);
create policy "Users manage own habits" on public.habits
  for all using (auth.uid() = user_id);
create policy "Users manage own goals" on public.goals
  for all using (auth.uid() = user_id);
create policy "Users manage own documents" on public.documents_reminders
  for all using (auth.uid() = user_id);
