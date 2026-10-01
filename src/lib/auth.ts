import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// A flat shape (not a discriminated union) because tsconfig has strict: false, which disables union narrowing.
// supabase/userId are set when ok is true; status/error when ok is false.
export interface AdminCheck {
  ok: boolean
  supabase?: ReturnType<typeof createClient>
  userId?: string
  email?: string
  status?: 401 | 403 | 503
  error?: string
}

// Authoritative admin check: verified user (getUser hits Supabase Auth) + membership in admin_users.
export async function checkAdmin(): Promise<AdminCheck> {
  let supabase: ReturnType<typeof createClient>
  try {
    supabase = createClient()
  } catch (e) {
    return { ok: false, status: 503, error: (e as Error).message }
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, status: 401, error: 'Not authenticated' }

  const { data: isAdmin, error } = await supabase.rpc('is_admin')
  if (error || !isAdmin) return { ok: false, status: 403, error: 'Not authorized' }

  return { ok: true, supabase, userId: user.id, email: user.email }
}

export function adminError(check: AdminCheck) {
  return NextResponse.json({ error: check.error }, { status: check.status })
}
