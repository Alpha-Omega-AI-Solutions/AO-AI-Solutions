// ============================================================
// FILE: lib/email/send-notification.js
// PURPOSE: Shared Resend sender for the public inquiry/review
// endpoints. Reuses the RESEND_API_KEY already configured in Vercel
// — no new transactional provider introduced.
// Email failure is intentionally never thrown to the caller: the
// database write is authoritative and must not be undone by a
// notification failure.
// ============================================================
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendNotificationEmail({ to, subject, html, replyTo }) {
  try {
    await resend.emails.send({
      from: 'AO AI Solutions <noreply@aoaisolutions.dev>',
      to,
      replyTo,
      subject,
      html,
    })
    return { sent: true }
  } catch (error) {
    console.error('[Email] Resend error:', error)
    return { sent: false, error: error.message }
  }
}
