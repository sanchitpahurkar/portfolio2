'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Btn, Card, Notice, inputClass } from '@/components/admin/ui'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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

  return (
    <Card className="w-full max-w-sm p-6">
      <h1 className="mb-1 text-2xl font-bold">Admin sign in</h1>
      <p className="mb-6 text-sm text-gray-500">Manage the portfolio content.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <Btn type="submit" disabled={loading} className="py-2">{loading ? 'Signing in…' : 'Sign in'}</Btn>
      </form>
    </Card>
  )
}
