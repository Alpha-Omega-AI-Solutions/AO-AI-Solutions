// ============================================================
// FILE: lib/cors.js
// PURPOSE: Smallest-appropriate CORS allowlist for the public
// cross-origin form endpoints called from the aoai-landing project
// (a separate Vercel project/origin serving aoaisolutions.dev).
// ============================================================

const PRODUCTION_ORIGINS = [
  'https://aoaisolutions.dev',
  'https://www.aoaisolutions.dev',
]

function isAllowedOrigin(origin) {
  if (!origin) return false
  if (PRODUCTION_ORIGINS.includes(origin)) return true
  // Allow localhost during local development only (never in prod).
  if (process.env.VERCEL_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin)) {
    return true
  }
  return false
}

/**
 * Applies CORS headers for an allowed origin and handles the OPTIONS
 * preflight. Returns true if the caller should stop (preflight
 * handled or origin rejected); false if the handler should continue.
 */
export function applyCors(req, res) {
  const origin = req.headers.origin

  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  }

  if (req.method === 'OPTIONS') {
    res.status(isAllowedOrigin(origin) ? 204 : 403).end()
    return true
  }

  if (!isAllowedOrigin(origin)) {
    res.status(403).json({ success: false, error: 'Origin not allowed' })
    return true
  }

  return false
}
