// ============================================================
// FILE: api/public-review.js
// PURPOSE: Public, cross-origin review-submission endpoint for the
// aoai-landing project. Replaces the unconfigured Formspree
// placeholder previously in LandingPage.jsx. Submissions are stored
// as 'pending' and are NOT auto-published to the site's reviews.json.
// ============================================================
import { ZodError } from 'zod'
import { applyCors } from '../lib/cors.js'
import { createReview } from '../lib/inquiries/create-review.js'
import { sendNotificationEmail } from '../lib/email/send-notification.js'

const ADMIN_EMAIL = process.env.AOAI_ADMIN_EMAIL || 'admin@aoaisolutions.dev'

export default async function handler(req, res) {
  if (applyCors(req, res)) return

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const body = req.body || {}

  if (body.hp_field) {
    return res.status(200).json({ success: true })
  }

  let review
  try {
    review = await createReview({
      name: body.name,
      business: body.business,
      rating: body.rating,
      review: body.review,
      sourcePage: body.sourcePage,
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({ success: false, error: 'Invalid submission' })
    }
    console.error('[public-review] Supabase insert error:', error.message)
    return res.status(502).json({ success: false, error: 'Unable to save your review. Please try again later.' })
  }

  await sendNotificationEmail({
    to: [ADMIN_EMAIL],
    subject: `New Review Pending Moderation — ${body.name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a2e;">
        <h2 style="color:#0F1115;">New Review — Pending Moderation</h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px 0;font-weight:600;width:120px;">Name</td><td>${body.name || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Business</td><td>${body.business || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Rating</td><td>${body.rating || ''} / 5</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;vertical-align:top;">Review</td><td style="white-space:pre-wrap;">${body.review || ''}</td></tr>
        </table>
        <p style="font-size:12px;color:#9ca3af;margin-top:16px;">Review this submission in Supabase before publishing to reviews.json.</p>
      </div>
    `,
  })

  return res.status(200).json({ success: true, id: review.id })
}
