create table public.dodik_scores (
  id uuid primary key,
  level text not null check (level in ('easy', 'normal', 'hard')),
  nickname text not null check (
    nickname = btrim(nickname) and char_length(nickname) between 2 and 18
    and nickname !~ '[[:cntrl:]]'
  ),
  score integer not null check (score between 0 and 500),
  amount integer not null check (amount between score::bigint * 1400 and score::bigint * 3000),
  detained boolean not null default false,
  created_at timestamptz not null default now()
);

create index dodik_scores_rank_idx on public.dodik_scores
  (level, amount desc, score desc, created_at asc, id);

alter table public.dodik_scores enable row level security;

revoke all on public.dodik_scores from public, anon, authenticated;
grant select (level, nickname, score, amount, detained, created_at, id) on public.dodik_scores to anon, authenticated;
grant insert (id, level, nickname, score, amount, detained) on public.dodik_scores to anon, authenticated;

create policy "Public can read the leaderboard"
  on public.dodik_scores for select to anon, authenticated using (true);

create policy "Players can submit a checked score"
  on public.dodik_scores for insert to anon, authenticated with check (true);
