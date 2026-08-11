// ============================================================
// FILE: api/public-inquiry.js
// PURPOSE: Public, cross-origin consultation/contact endpoint for
// the aoai-landing project (aoaisolutions.dev). Replaces the
// unconfigured Formspree placeholder previously in LandingPage.jsx.
//
//   aoai-landing (browser)
//     → POST here (CORS-restricted to aoaisolutions.dev)
//     → validate + honeypot
//     → Supabase `leads` (authoritative)
//     → Resend notification (best-effort)
//     → truthful { success } response
// ============================================================
import { ZodError } from 'zod'
import { applyCors } from '../lib/cors.js'
import { createInquiry } from '../lib/inquiries/create-inquiry.js'
import { sendNotificationEmail } from '../lib/email/send-notification.js'

const CONTACT_EMAIL = process.env.AOAI_CONTACT_EMAIL || 'contact@aoaisolutions.dev'

export default async function handler(req, res) {
  if (applyCors(req, res)) return

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const body = req.body || {}

  // Honeypot — a hidden field real visitors never fill. Silently
  // report success without touching Supabase.
  if (body.hp_field) {
    return res.status(200).json({ success: true })
  }

  let inquiry
  try {
    inquiry = await createInquiry({
      name: body.name,
      company: body.company,
      email: body.email,
      phone: body.phone,
      website: body.website,
      service: body.service,
      message: body.message,
      sourceForm: 'aoai-landing-contact',
      sourcePage: body.sourcePage,
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({ success: false, error: 'Invalid submission' })
    }
    console.error('[public-inquiry] Supabase insert error:', error.message)
    return res.status(502).json({ success: false, error: 'Unable to save your request. Please email us directly.' })
  }

  await sendNotificationEmail({
    to: [CONTACT_EMAIL],
    replyTo: body.email,
    subject: `New Consultation Request — ${body.name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a2e;">
        <h2 style="color:#0F1115;">New Consultation Request — aoaisolutions.dev</h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px 0;font-weight:600;width:120px;">Name</td><td>${body.name || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Company</td><td>${body.company || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Email</td><td>${body.email || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Phone</td><td>${body.phone || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Website</td><td>${body.website || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;">Service</td><td>${body.service || ''}</td></tr>
          <tr><td style="padding:8px 0;font-weight:600;vertical-align:top;">Message</td><td style="white-space:pre-wrap;">${body.message || ''}</td></tr>
        </table>
      </div>
    `,
  })

  return res.status(200).json({ success: true, id: inquiry.id })
}
