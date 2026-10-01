import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv } from './env'

// Refreshes the auth session cookie and gates /admin + /api/admin.
// This is a convenience redirect only; every admin route handler re-checks is_admin().
export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isAdminApi = pathname.startsWith('/api/admin')
  const isLoginPage = pathname === '/admin/login'

  const env = getSupabaseEnv()
  if (!env) {
    if (isAdminApi) return NextResponse.json({ error: 'Supabase is not configured' }, { status: 503 })
    return NextResponse.next({ request })
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && !isLoginPage) {
    if (isAdminApi) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login'
    url.search = ''
    if (pathname !== '/admin') url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  return response
}
