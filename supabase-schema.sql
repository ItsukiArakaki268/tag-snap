-- Supabase SQL Editor で実行してください

-- clothes テーブル作成
create table public.clothes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  size text not null,
  created_at timestamptz default now() not null
);

-- RLS (Row Level Security) を有効化
alter table public.clothes enable row level security;

-- 自分のデータのみ閲覧可能
create policy "Users can view own clothes"
  on public.clothes for select
  using (auth.uid() = user_id);

-- 自分のデータのみ追加可能
create policy "Users can insert own clothes"
  on public.clothes for insert
  with check (auth.uid() = user_id);

-- 自分のデータのみ削除可能
create policy "Users can delete own clothes"
  on public.clothes for delete
  using (auth.uid() = user_id);
