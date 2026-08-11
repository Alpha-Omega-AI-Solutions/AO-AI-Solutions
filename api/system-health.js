// ============================================================
// FILE: api/system-health.js
// PURPOSE: Vercel serverless function — daily Supabase health check.
// Invoked by the Vercel Cron configured in vercel.json. Confirms the
// AOAI Supabase project is reachable and records/verifies a heartbeat
// so the project does not go dormant from inactivity.
// SETUP REQUIRED:
//   In Vercel → Project Settings → Environment Variables, add:
//     SUPABASE_SERVICE_ROLE_KEY = (Supabase → Settings → API)
//     CRON_SECRET = (any strong random string)
// ============================================================
import { runDatabaseHealthCheck } from '../lib/health/database-health.js'

export const config = { runtime: 'nodejs' }

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    console.error('[Health] CRON_SECRET is not configured.')
    return res.status(500).json({ healthy: false, error: 'Server configuration error' })
  }

  const authHeader = req.headers.authorization
  if (authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ healthy: false, error: 'Unauthorized' })
  }

  try {
    const health = await runDatabaseHealthCheck()
    return res.status(health.healthy ? 200 : 503).json(health)
  } catch (error) {
    console.error('[Health] AOAI database health check failed:', error)
    return res.status(503).json({
      healthy: false,
      service: 'aoai-web',
      checkedAt: new Date().toISOString(),
      error: 'Database health check failed',
    })
  }
}
