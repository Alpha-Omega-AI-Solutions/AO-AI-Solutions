# AOAI Supabase Health Monitor

The `ao-ai-solutions` Vercel project runs a scheduled database-health
check once per day (`vercel.json` → `crons`, `17 9 * * *` UTC), hitting
`GET /api/system-health`.

Each run:

1. Reads the `public.system_health` row for `aoai-web` (connectivity check).
2. Calls `record_system_heartbeat('aoai-web')`, a `SECURITY DEFINER` RPC
   that upserts the row and increments `check_count`.
3. Re-reads the row to verify the write (verification check).

The endpoint requires `Authorization: Bearer <CRON_SECRET>` — Vercel Cron
sends this automatically once `CRON_SECRET` is set in the project's
environment variables. Manual/unauthenticated requests get `401`.
Responses are never cached (`Cache-Control: no-store`).

`system_health` has RLS enabled with no anon/authenticated policies —
only the service-role key (used server-side in `lib/supabaseAdmin.js`)
can read/write it, and only through the RPC for writes.

# AOAI Inquiry Pipeline

```
Contact.jsx (public form)
    ↓ client-side insert, anon key, honeypot-filtered
Supabase `leads` table         ← authoritative
    ↓ (fire-and-forget, non-blocking)
POST /api/contact → Resend email notification
```

- Database persistence is authoritative: `isSubmitSuccessful` only
  reflects a real Supabase insert, not just client-side validation.
- A failed notification email never rolls back or hides a stored lead.
- `leads` rows now also carry `inquiry_type`, `source_form`, and
  `source_page` for routing/reporting (migration
  `20260810120001_leads_source_tracking.sql`).
- The hidden `website` field on the form is a spam honeypot; a filled
  value causes the submission to be silently dropped before it reaches
  Supabase.

## Environment variables

See `.env.example` for the full list. Notably:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — browser-safe, used by
  `src/lib/supabase.js` for the public Contact form and portal auth.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only, used by
  `lib/supabaseAdmin.js` (never imported from `src/`).
- `CRON_SECRET` — authenticates the Vercel Cron → `/api/system-health` call.
- `AOAI_CONTACT_EMAIL` (and `AOAI_SUPPORT_EMAIL` / `AOAI_ADMIN_EMAIL` /
  `AOAI_BILLING_EMAIL` / `AOAI_FOUNDER_EMAIL`) — optional overrides for
  notification recipients in `api/contact.js`. Unset today; the code
  falls back to the addresses already in production use.

## Applying the Supabase migrations

No Supabase CLI link exists in this environment. Apply
`supabase/migrations/*.sql` in order via the Supabase SQL editor (or
`supabase db push` once linked) before relying on the health check or
the new `leads` columns.
