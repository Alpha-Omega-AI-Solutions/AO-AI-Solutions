-- ============================================================
-- FILE: 20260810120002_reviews.sql
-- PURPOSE: Storage for public review-form submissions from
-- aoaisolutions.dev (previously posted to an unconfigured Formspree
-- placeholder and were never captured anywhere).
-- New submissions default to 'pending' — they are not published to
-- the site's static reviews.json automatically; that remains a
-- manual/editorial step until an admin moderation UI exists.
-- ============================================================

create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),

    name text not null,
    business text,
    rating smallint not null check (rating between 1 and 5),
    review_text text not null,

    status text not null default 'pending',

    source text not null default 'aoai-landing',
    source_page text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

-- No anon/authenticated policies: writes happen only through the
-- service-role client in the server-side public-review API route.
