# AOAI Infrastructure Maintenance Standard

Part of the AOAI Flagship Enterprise delivery standard. Applies to every AOAI-built product that owns a database, scheduled jobs or third-party infrastructure. Written 2026-12-01 after a free-tier Supabase development project (stork-dev) was paused for inactivity.

## 1. Requirements for every product

| Requirement | Minimum bar |
|---|---|
| Inventory | Each database is listed in the product's docs with provider, organization, project name and ref, environment, plan, owning app and repo, and the provider's inactivity policy. |
| Health endpoint | A server-side endpoint (for example `GET /api/system-health`) that checks real database connectivity. It is protected by `Authorization: Bearer <CRON_SECRET>`, returns `Cache-Control: no-store`, and never exposes credentials or row data. |
| Heartbeat and read-back | Where the database supports it: an RLS-locked `system_health` table, written only through a `SECURITY DEFINER` RPC, then read back to prove the write landed. (Reference: AOAI `supabase/migrations/20260810120000_system_health.sql`, `api/system-health.js`.) |
| Scheduled verification | The health check runs on a schedule in **production** (Vercel Cron only runs on production deployments). Verify execution from the database (`last_success_at`, `check_count`) or provider logs, never from the existence of a `vercel.json` entry. |
| Failure notification | A failed check must reach a human: an email via the product's mail provider or an uptime monitor. A row that says `unhealthy` that nobody reads is not monitoring. |
| Scheduled-job visibility | Every cron is listed with its schedule and what it touches. Jobs that write business data record their last successful run. |
| Backups and recovery | Record the provider's backup and restore capability per plan (free tiers are limited), plus a tested restore path for production. |
| Environments | Separate databases and secrets per environment. Health checks are environment-specific and labeled. |
| Credentials | Service-role keys and database URLs live only in server environment variables. Never in client bundles, repos, logs or docs. |
| Ownership | Each external dependency (database, email, payments, DNS, monitoring) names an owner and the account or organization it lives under. |

## 2. Inactivity policy: legitimate activity only

- Health checks exist to detect failure in systems that serve real users. They must not be used to keep an otherwise unused project alive against a provider's free-tier policy.
- **Production databases** of live products get scheduled health checks (real operational monitoring).
- **Development or preview databases** that pause when nobody is working on them are expected behavior. Restore them on demand (free on Supabase), or move the organization to a paid plan if always-on dev is worth the cost. Do not add keep-alive traffic to dev projects.

## 3. Current AOAI inventory (verified 2026-12-01)

| Database | Provider / org / plan | App and repo | Status | Health monitoring | Risk |
|---|---|---|---|---|---|
| `misc` (`ogoywvefplnlqgueedxn`), production | Supabase, org "AOAI Solutions", **Free** | aoaisolutions.dev, `AO-AI-Solutions` | ACTIVE_HEALTHY | Daily Vercel cron `17 9 * * *` to `/api/system-health`. Verified from the DB: `aoai-web` healthy, last success 2026-12-01 09:17 UTC, 114 checks since 2026-08-11 | Low while the cron runs. No failure email yet (gap). |
| `stork-dev` (`xfnjrnztyyytrnwepbfz`), development | Supabase, same org, Free | Störk dev and previews, `Alpha-Omega-AI-Solutions/stork` | Was INACTIVE (paused); restored 2026-12-01 | None by design (dev). The `stork` Vercel project's only cron (`finalize-deletions`) never runs, because production deploys are disabled (`deploymentEnabled.main: false`). | Will pause again after about 7 idle days. Expected. |
| `stork-prod`, production | Supabase, separate org, **Pro** (per ADR-025) | Störk production | Not visible to this connector (one org per OAuth connection) | Not bootstrapped yet | Pro plan does not pause. Monitoring to add at bootstrap. |
| Pepscore `neondb` | Neon (Vercel-attached) | pepscorelab.com, `compscigrad/Pepscore-` | Healthy (read-only check 2026-12-02 00:04 UTC, about 1.9 s cold start, 120 products, latest invoice 2026-11-27) | No dedicated health endpoint. 8 daily crons already query the DB. | No inactivity pause (Neon scales compute to zero and wakes on connect). Gap: no failure alerting. |

## 4. Open actions

1. AOAI `misc`: add failure email from `/api/system-health` (Resend is already used by `api/contact.js`).
2. Pepscore: add a protected `/api/system-health` (DB ping plus cron last-run summary, no writes needed) and an uptime monitor. Needs a production deploy and founder approval.
3. Störk: add the health endpoint and cron to the `stork-prod` bootstrap checklist, so it ships with the first production deployment.
4. stork-dev: no keep-alive. Restore when development resumes.
