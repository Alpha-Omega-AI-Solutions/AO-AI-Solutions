// ============================================================
// FILE: lib/health/notify.js
// PURPOSE: Failure notification for the daily AOAI database health
// check. A failed check emails the configured recipients through the
// Resend account already used by api/contact.js. Notification errors
// are logged and swallowed: alerting must never change the health
// result the cron reports.
// ENV: RESEND_API_KEY (already set for api/contact.js)
//      AOAI_ALERT_EMAIL (optional, comma-separated; falls back to
//      AOAI_ADMIN_EMAIL, then the founder address)
// ============================================================
import { Resend } from 'resend'

const FALLBACK_RECIPIENT = 'michael.smith@aoaisolutions.dev'
const FROM = 'AO AI Solutions Monitoring <noreply@aoaisolutions.dev>'

export function alertRecipients(env = process.env) {
  const raw = env.AOAI_ALERT_EMAIL || env.AOAI_ADMIN_EMAIL || FALLBACK_RECIPIENT
  return raw.split(',').map((s) => s.trim()).filter(Boolean)
}

export function buildHealthAlert(result, { test = false } = {}) {
  const service = result?.service || 'aoai-web'
  const checkedAt = result?.checkedAt || new Date().toISOString()
  const subject = test
    ? `[TEST] AOAI health alert check (${service})`
    : `[ALERT] AOAI database health check failed (${service})`
  const lines = [
    test
      ? 'This is a controlled test of the AOAI health-check failure alert. No failure occurred.'
      : 'The scheduled AOAI database health check reported a failure.',
    '',
    `Service: ${service}`,
    `Checked at: ${checkedAt}`,
    `Healthy: ${test ? 'n/a (test)' : String(Boolean(result?.healthy))}`,
    `Error: ${test ? 'none (test)' : String(result?.error || 'unknown')}`,
    '',
    'Endpoint: /api/system-health (Vercel Cron, daily 09:17 UTC).',
    'Runbook: docs/HealthAndInquiries.md and docs/InfrastructureMaintenanceStandard.md.',
  ]
  return { subject, text: lines.join('\n') }
}

/** Sends the alert. `send` is injectable for tests; by default it uses Resend. Returns { sent, error? } and never throws. */
export async function notifyHealthFailure(result, { test = false, env = process.env, send } = {}) {
  try {
    const to = alertRecipients(env)
    const { subject, text } = buildHealthAlert(result, { test })
    const sender =
      send ||
      (async (message) => {
        if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured')
        const resend = new Resend(env.RESEND_API_KEY)
        const { error } = await resend.emails.send(message)
        if (error) throw new Error(error.message || 'Resend send failed')
      })
    await sender({ from: FROM, to, subject, text })
    return { sent: true }
  } catch (error) {
    console.error('[Health] Failure notification could not be sent:', error?.message || error)
    return { sent: false, error: String(error?.message || error).slice(0, 200) }
  }
}
