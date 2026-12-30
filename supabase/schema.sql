-- fukuoka-trip 자체 맛집 리뷰 테이블
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 200),
  created_at timestamptz not null default now(),
  unique (restaurant_id, user_id)
);

alter table public.reviews enable row level security;

drop policy if exists "reviews are readable by everyone" on public.reviews;
create policy "reviews are readable by everyone"
  on public.reviews for select
  using (true);

drop policy if exists "users can insert own reviews" on public.reviews;
create policy "users can insert own reviews"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "users can update own reviews" on public.reviews;
create policy "users can update own reviews"
  on public.reviews for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "users can delete own reviews" on public.reviews;
create policy "users can delete own reviews"
  on public.reviews for delete
  using (auth.uid() = user_id);
