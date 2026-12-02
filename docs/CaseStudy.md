# AOAI Solutions — Living Case Study

Internal record. Updated incrementally as meaningful work lands, not
reconstructed at launch. Distinguishes verified facts from planned/
future items — nothing here is published externally without review.

## 2026-08-10 — Supabase health monitoring + broken production forms

**Problem discovered**: the AOAI Supabase project (`ogoywvefplnlqgueedxn`)
had received an inactivity warning. Investigation found two compounding
issues, neither previously documented:

1. `ao-ai-solutions` (the app containing Supabase integration, the
   Contact form, and the admin/client portals) had **no Supabase
   credentials configured in Vercel at all** — only `RESEND_API_KEY`
   existed. The Contact form's Supabase insert had been silently
   failing in production while still showing visitors a fake "Message
   Received" success state.
2. The actual live production domain, `aoaisolutions.dev`, is served
   by a *different* Vercel project (`aoai-landing`) than the one
   containing the Supabase/backend work. That project's Contact and
   Review forms pointed at literal unconfigured Formspree placeholder
   URLs (`YOUR_FORMSPREE_ID`) — every real visitor submission on the
   live site was failing silently. This predated this engagement.

**Implemented** (COMPLETED unless noted):
- `system_health` table + RLS + `record_system_heartbeat()` SECURITY
  DEFINER RPC; daily Vercel Cron hitting `/api/system-health`
  (cron-secret authenticated, no-store) performs a read → heartbeat
  write → verification read against Supabase.
- `leads` table extended (not duplicated) with `inquiry_type`,
  `source_form`, `source_page`, `metadata` for routing/reporting.
- New `reviews` table (status defaults to `pending` — no
  auto-publish) for the review-submission form, which had no storage
  destination before.
- Cross-project public API boundary (`api/public-inquiry.js`,
  `api/public-review.js` in `ao-ai-solutions`) with an origin-scoped
  CORS allowlist (`aoaisolutions.dev`, `www.aoaisolutions.dev`) so
  `aoai-landing` can submit forms without ever holding a Supabase
  service-role key.
- `aoai-landing`'s Contact and Review forms rewired from the
  Formspree placeholders to these endpoints; honeypot spam protection
  added to both; success state is now gated on actual backend
  confirmation instead of assumed on fetch completion.
- Found and fixed a latent build risk: `resend` was listed in
  `package.json` but missing from `package-lock.json`/`node_modules` —
  `npm ci` in a Vercel build could have failed to resolve it.
- **BLOCKED pending owner action**: live end-to-end verification (an
  actual Supabase insert from production) requires real Supabase
  credentials (`VITE_SUPABASE_URL`, anon/publishable key,
  service-role/secret key) — not available in this environment (no
  Supabase CLI, no cached token, no MCP access). See final report.

**Business framing for future public case study** (not yet approved
for external use): *"We found the client's own database was about to
go dormant, and their live site's forms had been silently failing —
we shipped an automated health monitor and rebuilt the entire lead
pipeline before anyone thought to ask."*

## 2026-12-01 — Cross-project database health audit

- **Trigger:** a Supabase inactivity notice. The project was identified through the Supabase API, not assumed: `stork-dev` (`xfnjrnztyyytrnwepbfz`, AOAI Solutions org, Free plan) was `INACTIVE`. It was restored at no cost and verified intact afterwards (70 RLS-enabled tables, 188 policies, migration 0079, 17 auth users).
- **The August monitor is still doing its job:** `misc`'s `system_health` row for `aoai-web` shows a last success on 2026-12-01 09:17 UTC and 114 checks since 2026-08-11. Read-back verified directly in the database.
- **Root cause for Störk dev:** its only cron runs on production deployments, which are disabled by design, so nothing touched the dev database for about 10 weeks. Decision: no keep-alive traffic on development projects; restore on demand.
- **Pepscore (Neon):** healthy on a read-only check. No inactivity pause applies, but there is no failure alerting yet.
- **New standard:** `docs/InfrastructureMaintenanceStandard.md`, the database lifecycle requirements for every AOAI product.

## Planned / future (not started)

- AI Site Manager, AOAI Managed Intelligence subscription, client
  portal — see `docs/ProductStrategy.md`. Documented as roadmap only.
- Flagship package public-copy refresh — recommended, not applied;
  see final report for the specific change considered.
