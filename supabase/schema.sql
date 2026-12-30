-- fukuoka-trip 자체 맛집 리뷰 테이블
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating numeric(2,1) not null check (rating between 0.5 and 5 and rating * 2 = floor(rating * 2)),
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


-- 기존 reviews 테이블을 0.5점 단위로 전환 (이미 테이블이 있으면 이 블록만 실행)
alter table public.reviews alter column rating type numeric(2,1);
alter table public.reviews drop constraint if exists reviews_rating_check;
alter table public.reviews add constraint reviews_rating_check
  check (rating between 0.5 and 5 and rating * 2 = floor(rating * 2));

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- fukuoka-trip 예산 계정 저장 테이블 (로그인 사용자 본인만)
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요.
create table if not exists public.budgets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_budget numeric not null default 0,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.budgets enable row level security;

drop policy if exists "users can read own budget" on public.budgets;
create policy "users can read own budget"
  on public.budgets for select
  using (auth.uid() = user_id);

drop policy if exists "users can insert own budget" on public.budgets;
create policy "users can insert own budget"
  on public.budgets for insert
  with check (auth.uid() = user_id);

drop policy if exists "users can update own budget" on public.budgets;
create policy "users can update own budget"
  on public.budgets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "users can delete own budget" on public.budgets;
create policy "users can delete own budget"
  on public.budgets for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.budgets to authenticated;

-- fukuoka-trip 호텔·숙소 리뷰: 기존 reviews 테이블 확장 (2026-12-30)
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요. 실행 전에는 호텔 리뷰만 "준비 중"으로 표시되고 맛집 리뷰는 그대로 동작해요.
alter table public.reviews
  add column if not exists target_type text not null default 'restaurant';

alter table public.reviews drop constraint if exists reviews_target_type_check;
alter table public.reviews add constraint reviews_target_type_check
  check (target_type in ('restaurant', 'hotel'));

-- 한 곳당 한 리뷰: 대상 종류까지 포함해 유일하게
alter table public.reviews drop constraint if exists reviews_restaurant_id_user_id_key;
alter table public.reviews drop constraint if exists reviews_target_user_key;
alter table public.reviews add constraint reviews_target_user_key
  unique (target_type, restaurant_id, user_id);

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- fukuoka-trip 관광 리뷰 + 작성자 마스킹 (2026-12-30)
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요. 실행 전에는 관광 리뷰만 "준비 중"으로 표시되고 맛집·호텔 리뷰는 그대로 동작해요.
-- author_mask에는 이메일 전체가 아니라 첫 글자+*** (예: v***)만 저장해요.
alter table public.reviews
  add column if not exists author_mask text not null default '회원***';

alter table public.reviews drop constraint if exists reviews_target_type_check;
alter table public.reviews add constraint reviews_target_type_check
  check (target_type in ('restaurant', 'hotel', 'place'));

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- fukuoka-trip 일정·북마크·내 숙소·체크리스트 계정 동기화 (2026-12-30)
-- Supabase 대시보드 > SQL Editor에서 한 번 실행하세요. 실행 전에는 "계정 저장을 준비 중이에요" 안내와 함께 이 기기에만 저장돼요.
-- data jsonb: { plan, daySouvenir, favRestaurants, favPlaces, favHotels, favSouvenirs, lodging, checklist }
create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

drop policy if exists "users can read own data" on public.user_data;
create policy "users can read own data"
  on public.user_data for select
  using (auth.uid() = user_id);

drop policy if exists "users can insert own data" on public.user_data;
create policy "users can insert own data"
  on public.user_data for insert
  with check (auth.uid() = user_id);

drop policy if exists "users can update own data" on public.user_data;
create policy "users can update own data"
  on public.user_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "users can delete own data" on public.user_data;
create policy "users can delete own data"
  on public.user_data for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.user_data to authenticated;
