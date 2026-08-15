# AOAI Product Strategy — Flagship, AI Site Manager, Managed Intelligence

Status: **DOCUMENTED / DEFERRED**. Nothing in this document is built. It
records product decisions from the 2026-08-10 planning session so they
survive independent of chat history. No client portal, AI Site Manager,
or subscription billing exists yet.

## 1. Two architectural layers

- **Public acquisition layer** — `aoaisolutions.dev`, currently the
  `aoai-landing` Vercel project (static React/Vite). Purpose: SEO,
  package presentation, lead capture, review intake, credibility. This
  stays live and is the front door while the larger platform is built.
- **Future AOAI platform** — auth, client accounts, client portal,
  admin portal, project/lead management, payments, AI Site Manager,
  automation. Not started. The `ao-ai-solutions` repo's `/admin` and
  `/portal` routes are an early, minimal precursor (leads list, basic
  auth), not this platform.

Package definitions should stay compatible with this future layer
without requiring it to exist today.

## 2. Existing pricing architecture (as of this audit)

`aoai-landing/public/catalog.html` already contains a full 8-tier
project catalog ($0 discovery call → $18,500+ Digital Ecosystem
Package) **and** an existing recurring "Growth Partner Retainer"
program:

| Tier | Price | Includes |
|---|---|---|
| Starter Support | $500/mo | Maintenance, monitoring, monthly updates, reporting |
| Growth Support | $1,000/mo | Starter + automation, SEO, conversion optimization |
| Strategic Partner | $1,500/mo | Growth + AI systems, custom dev, strategy |

**This predates tonight's session and was not built as part of it.**
It is important prior art for "AOAI Managed Intelligence" (§5) — the
two must be reconciled, not duplicated. No pricing or copy in
`catalog.html` was changed tonight; see §9.

## 3. AI Concierge vs. AI Site Manager

Two distinct products. Do not conflate them in copy or code.

| | AI Concierge | AI Site Manager |
|---|---|---|
| Audience | The client's customers/prospects | The client (business owner) |
| Job | Answer questions, qualify leads, route inquiries on the client's live site | Let the client change their own site/business data via natural language, without touching code |
| Status | Listed today in the flagship's "AI" column as a deliverable | Not built. Concept only. |

## 4. AI Site Manager — product definition (future)

- **Purpose**: business owner says "change our premium price to $299"
  or "swap the hero image" and the system carries it out without the
  client touching GitHub, Vercel, or Supabase directly.
- **Pipeline**: request → intent/scope interpretation → ask for
  missing info if needed → risk classification → controlled change →
  automated verification → preview/approval (when required) → deploy
  → audit log entry → rollback path.
- **Risk tiers**:
  - **Low** (near-real-time, minimal approval): text edits, prices,
    hours, contact info, FAQs, approved image swaps, testimonials,
    basic metadata.
  - **Moderate** (AI prepares, client approves before production):
    section rearrangement, new page sections, nav changes, new
    landing pages, form changes, larger styling changes.
  - **High** (human/technical review required, never autonomous):
    payments, auth, database schema/migrations, destructive
    operations, security config, compliance-sensitive systems,
    infrastructure changes.
- **Client portal surface** (future): "My Website," "AI Site Manager,"
  "Request Change," "Change History," "Support" — plain-business
  language, no GitHub/Vercel/Supabase exposed directly.
- **Safety boundary** (future): a client's AI Site Manager requests
  must be scoped to that client's own project/environment — never
  another client's project, AOAI internal infra, or unrelated repos.
- Current capability: none. Planned: the pipeline above, scoped
  initially to Level 1 changes. Future vision: "why did leads drop
  this month," generative landing pages, proactive FAQ suggestions
  from support-question patterns.

## 5. AOAI Managed Intelligence (working name)

Recommended framing: **Managed Intelligence extends, not replaces,**
the existing Growth Partner Retainer tiers (§2) once AI Site Manager
exists. Recommendation — do not finalize without owner review:

- **Starter Support / Growth Support** — unchanged for now; AI Site
  Manager offered as an **optional add-on** once built.
  Traditional maintenance (updates, monitoring, backups, minor
  support) stays the core of these tiers.
- **Strategic Partner** — natural home for an initial AI Site Manager
  allowance once built, since it already includes "AI Systems."
- **Flagship Digital Ecosystem ($18,500+)** — the *build* fee should
  include AI Site Manager *setup* and a defined introductory usage
  period, not unlimited lifetime access. Continued access after that
  period requires an ongoing subscription (Strategic Partner tier or
  a dedicated Managed Intelligence line item — TBD by owner).
- Usage must be bounded (request count, token usage, deployment
  count) so a fixed subscription price never exposes AOAI to
  unbounded AI/infra cost.
- Traditional maintenance and Managed Intelligence are **not
  identical** — maintenance is human-driven upkeep; Managed
  Intelligence is AI-assisted natural-language operation. They may
  end up as separate line items or a base+premium split; needs
  owner input once AI Site Manager scope is closer to real.

## 6. AOAI baseline delivery standard

Applies to every AOAI engagement and every AOAI-owned product,
regardless of package tier. Not a public-facing upsell list — this is
the quality floor: responsive/mobile-correct UI, accessibility,
security (no exposed secrets, least-privilege service roles), privacy,
performance, reliable hosting/deployment, clean architecture,
data-integrity (RLS, validated migrations), truthful user-facing
success/error states, analytics instrumentation, and a documented
handoff. Tonight's Contact-form fix (removing the false-success state)
and the `system_health`/`reviews` RLS design are concrete examples of
this standard being enforced, not sold.

**Visual documentation standard (added 2026-08-14, Pepscore sprint).**
Case studies should include visual evidence of meaningful project
evolution whenever appropriate, including before/after screenshots,
major interface milestones, responsive views, and legacy assets that
demonstrate measurable transformation. Applies to Pepscore and every
future AOAI-built project's case study — capture representative
screenshots at major stages (not every commit), organize them under
that project's own `docs/case-studies/<project>/` structure rather
than scattering them through the source tree, and never capture
secrets, credentials, or customer PII in a screenshot.

## 7. AOAI "eat our own cooking" principle

AOAI Solutions, PepScore Lab, Störk, and future AOAI-owned products
should demonstrate the standard AOAI sells, proportionate to each
product's actual needs — not indiscriminate feature duplication. The
Supabase health monitor and honest form-persistence work done tonight
on `ao-ai-solutions` are exactly this kind of internal proof point.

## 8. What this document is not

Not a pricing decision, not a scope commitment to any client, not an
implementation plan with dates. It exists so a future session doesn't
have to reconstruct these decisions from chat history.

## 9. Open items requiring the owner (not inferred)

- Whether to rename/restructure the existing Growth Partner Retainer
  tiers around Managed Intelligence, or keep them separate.
- Final AI Site Manager pricing/usage allowances.
- Whether the flagship card's public copy should be updated now to
  hint at future AI Site Manager positioning, given the risk of
  advertising a capability that doesn't exist yet — recommend holding
  off until the feature is closer to real; see final report for the
  specific copy considered and not applied.
