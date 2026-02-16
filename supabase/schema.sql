-- Smart Bookmark App — Supabase Schema
-- Run this in Supabase Dashboard → SQL Editor

-- 1. Create the bookmarks table
create table public.bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  url text not null,
  created_at timestamptz default now() not null
);

-- 2. Enable Row Level Security
alter table public.bookmarks enable row level security;

-- 3. RLS Policies — each user can only access their own bookmarks
create policy "Users can view their own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own bookmarks"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- 4. Set REPLICA IDENTITY to FULL so DELETE events include all columns
-- (needed for real-time filtering by user_id on DELETE events)
alter table public.bookmarks replica identity full;

-- 5. Enable Realtime for the bookmarks table
alter publication supabase_realtime add table public.bookmarks;
