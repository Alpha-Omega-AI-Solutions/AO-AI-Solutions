// ============================================================
// FILE: lib/supabaseAdmin.js
// PURPOSE: Server-only Supabase client using the service-role key.
// SCOPE: Imported only from api/*.js (Vercel serverless functions).
// NEVER import this from anything under src/ — it would bundle the
// service-role key into the browser build.
// ============================================================
import { createClient } from '@supabase/supabase-js'

let client = null

export function getSupabaseAdmin() {
  if (client) return client

  const url = process.env.VITE_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      '[AO AI] Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment.'
    )
  }

  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  return client
}
