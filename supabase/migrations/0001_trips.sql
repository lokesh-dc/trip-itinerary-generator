create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  start_date date,
  end_date date,
  budget numeric check (budget is null or budget >= 0),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  check (end_date is null or start_date is null or end_date >= start_date)
);
alter table trips enable row level security;
create policy "Users manage own trips" on trips for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- A plan is saved atomically with its trip; estimates never become expenses.
alter table trips add column if not exists itinerary jsonb;
alter table trips add column if not exists planner_preferences jsonb;
