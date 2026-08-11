-- ============================================================
-- FILE: 20260810120001_leads_source_tracking.sql
-- PURPOSE: Add lightweight source/type tracking to the existing
-- leads table (used by Contact.jsx + AdminPortal.jsx) instead of
-- creating a duplicate inquiries table.
-- ============================================================

alter table public.leads
    add column if not exists inquiry_type text not null default 'general';

alter table public.leads
    add column if not exists source_form text;

alter table public.leads
    add column if not exists source_page text;

alter table public.leads
    add column if not exists metadata jsonb not null default '{}'::jsonb;
