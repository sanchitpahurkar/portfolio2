import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/auth/logout -> clears the session cookie
export async function POST() {
  try {
    await createClient().auth.signOut()
  } catch {
    // Not configured or already signed out: nothing to clear.
  }
  return NextResponse.json({ data: { ok: true } })
}
