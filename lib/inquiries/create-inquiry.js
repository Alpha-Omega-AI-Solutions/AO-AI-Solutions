// ============================================================
// FILE: lib/inquiries/create-inquiry.js
// PURPOSE: Shared, server-side inquiry persistence for public form
// endpoints (currently: api/public-inquiry.js, called cross-origin
// from the aoai-landing project). Reuses the existing `leads` table
// — no duplicate storage.
// ============================================================
import { z } from 'zod'
import { getSupabaseAdmin } from '../supabaseAdmin.js'

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(150).optional(),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional(),
  website: z.string().trim().max(500).optional(),
  service: z.string().trim().max(100).optional(),
  message: z.string().trim().max(5000).optional(),
  sourceForm: z.string().trim().max(100).optional(),
  sourcePage: z.string().trim().max(500).optional(),
})

export async function createInquiry(input) {
  const data = inquirySchema.parse(input)
  const supabase = getSupabaseAdmin()

  const { data: row, error } = await supabase
    .from('leads')
    .insert([{
      full_name: data.name,
      company: data.company || null,
      email: data.email,
      phone: data.phone || null,
      service: data.service || 'not-sure',
      message: data.message || null,
      status: 'new',
      inquiry_type: 'general',
      source_form: data.sourceForm || 'aoai-landing-contact',
      source_page: data.sourcePage || null,
      metadata: data.website ? { website: data.website } : {},
    }])
    .select('id,created_at')
    .single()

  if (error) {
    throw new Error(`Unable to create inquiry: ${error.message}`)
  }

  return row
}
