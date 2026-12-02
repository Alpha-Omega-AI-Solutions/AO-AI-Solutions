// ============================================================
// FILE: lib/inquiries/create-review.js
// PURPOSE: Shared, server-side review-submission persistence for
// api/public-review.js. Stores to the `reviews` table with
// status='pending' — never auto-published.
// ============================================================
import { z } from 'zod'
import { getSupabaseAdmin } from '../supabaseAdmin.js'

export const reviewSchema = z.object({
  name: z.string().trim().min(2).max(100),
  business: z.string().trim().max(150).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(5).max(3000),
  sourcePage: z.string().trim().max(500).optional(),
})

export async function createReview(input) {
  const data = reviewSchema.parse(input)
  const supabase = getSupabaseAdmin()

  const { data: row, error } = await supabase
    .from('reviews')
    .insert([{
      name: data.name,
      business: data.business || null,
      rating: data.rating,
      review_text: data.review,
      status: 'pending',
      source: 'aoai-landing',
      source_page: data.sourcePage || null,
    }])
    .select('id,created_at')
    .single()

  if (error) {
    throw new Error(`Unable to create review: ${error.message}`)
  }

  return row
}
