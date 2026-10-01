import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getSupabaseEnv } from './env'

// Cookie-less anon client for public reads. Not touching cookies() keeps public pages static/ISR.
export function createPublicClient() {
  const env = getSupabaseEnv()
  if (!env) return null
  return createSupabaseClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
