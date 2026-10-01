import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const bodySchema = z.object({ email: z.email(), password: z.string().min(1).max(200) })

// POST /api/auth/login { email, password } -> sets the session cookie, admins only
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and password' }, { status: 422 })

  let supabase
  try {
    supabase = createClient()
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 503 })
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })

  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (!isAdmin) {
    await supabase.auth.signOut()
    return NextResponse.json({ error: 'This account is not an admin' }, { status: 403 })
  }

  return NextResponse.json({ data: { ok: true } })
}
