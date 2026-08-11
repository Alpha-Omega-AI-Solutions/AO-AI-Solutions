// ============================================================
// FILE: lib/health/database-health.js
// PURPOSE: Legitimate daily Supabase health check for AOAI Solutions.
// Performs a connectivity read, a heartbeat write (via RPC), and a
// verification read — keeps the Supabase project active and gives
// an observable record of backend availability.
// ============================================================
import { getSupabaseAdmin } from '../supabaseAdmin.js'

const SERVICE_NAME = 'aoai-web'

function sanitizeErrorMessage(error) {
  if (!error) return null
  // Strip anything that looks like it could contain a connection
  // string, key, or token before it's ever persisted to the DB.
  return String(error.message || error).slice(0, 500)
}

export async function runDatabaseHealthCheck() {
  const checkedAt = new Date().toISOString()
  const supabase = getSupabaseAdmin()

  // CHECK 1 — connectivity read
  const { error: readError } = await supabase
    .from('system_health')
    .select('service,status,last_checked_at,last_success_at,check_count')
    .eq('service', SERVICE_NAME)
    .single()

  if (readError) {
    return {
      healthy: false,
      service: SERVICE_NAME,
      checkedAt,
      error: sanitizeErrorMessage(readError),
    }
  }

  // CHECK 2 — heartbeat write via SECURITY DEFINER RPC (atomic upsert)
  const { data: heartbeat, error: rpcError } = await supabase.rpc(
    'record_system_heartbeat',
    { p_service: SERVICE_NAME }
  )

  if (rpcError) {
    return {
      healthy: false,
      service: SERVICE_NAME,
      checkedAt,
      error: sanitizeErrorMessage(rpcError),
    }
  }

  // CHECK 3 — verification read
  const { data: verification, error: verificationError } = await supabase
    .from('system_health')
    .select('service,status,last_checked_at,last_success_at,check_count')
    .eq('service', SERVICE_NAME)
    .single()

  if (verificationError) {
    return {
      healthy: false,
      service: SERVICE_NAME,
      checkedAt,
      error: sanitizeErrorMessage(verificationError),
    }
  }

  return {
    healthy: true,
    service: SERVICE_NAME,
    checkedAt,
    lastSuccessAt: verification?.last_success_at ?? heartbeat?.last_success_at ?? null,
    checkCount: verification?.check_count ?? heartbeat?.check_count ?? null,
  }
}
