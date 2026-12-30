'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import CmsImage from '@/app/components/CmsImage'
import { Btn, Notice, inputClass } from '@/components/admin/ui'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Only allow redirects back into the admin area.
  const nextParam = searchParams.get('next') ?? ''
  const next = nextParam.startsWith('/admin') && !nextParam.startsWith('//') ? nextParam : '/admin'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const body = await res.json().catch(() => ({}))
    setLoading(false)
    if (!res.ok) {
      setError(body.error ?? 'Sign in failed')
      return
    }
    router.replace(next)
    router.refresh()
  }

  // The lamp on the portrait brightens as the form fills in.
  const lamp = Math.min(46, 12 + Math.min(email.length, 14) + Math.min(password.length, 10) * 2)

  return (
    <main className="dark flex min-h-screen flex-col bg-bg text-fg panel:flex-row">
      <div className="ad-lamp relative grid min-h-[300px] flex-1 place-items-center overflow-hidden bg-black" style={{ '--lamp': `${lamp}%` } as React.CSSProperties}>
        <div className="relative aspect-square w-[min(100%,720px)]">
          <CmsImage src="/assets/me.png" alt="" width={720} height={720} priority className="h-full w-full brightness-[1.3]" />
          <div aria-hidden="true" className="absolute -inset-px" style={{ background: 'radial-gradient(circle at 60% 47%, rgba(0,0,0,0) var(--lamp), #000 calc(var(--lamp) + 22%))' }} />
        </div>
      </div>

      <div className="flex flex-col justify-center bg-sur px-[clamp(20px,5vw,64px)] py-12 panel:w-[528px]">
        <div className="ad-slide mx-auto w-full max-w-[400px]">
          <h1 className="display text-[80px]">Admin<br />sign in</h1>
          <p className="mb-9 mt-4 text-mut">Manage the portfolio content.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[15px] font-semibold">Email</label>
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} min-h-[50px]`} />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[15px] font-semibold">Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} min-h-[50px] pr-[76px]`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-1 top-[3px] min-h-11 min-w-[60px] text-[15px] text-mut transition-colors hover:text-fg">
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            {error && <Notice kind="error">{error}</Notice>}
            <Btn type="submit" disabled={loading} className="mt-2 min-h-[52px] rounded-[26px]">{loading ? 'Signing in' : 'Sign in'}</Btn>
            <a href="/" className="inline-flex min-h-11 items-center self-start text-mut transition-colors hover:text-acc">Back to the site</a>
          </form>
        </div>
      </div>
    </main>
  )
}
