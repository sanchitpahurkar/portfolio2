'use client'

export class ApiError extends Error {
  issues: Record<string, string>
  status: number
  constructor(message: string, status: number, issues: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.issues = issues
  }
}

/** fetch wrapper for /api/admin: JSON in/out, redirects to login when the session expired. */
export async function api<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init
  const res = await fetch(path, {
    ...rest,
    headers: json !== undefined ? { 'Content-Type': 'application/json', ...rest.headers } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: 'no-store',
  })
  const body = await res.json().catch(() => ({}))
  if (res.status === 401 && typeof window !== 'undefined') {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`
  }
  if (!res.ok) throw new ApiError(body.error || res.statusText, res.status, body.issues)
  return body.data as T
}

export async function uploadFile(file: File, folder: string): Promise<{ path: string; url: string }> {
  const form = new FormData()
  form.append('file', file)
  form.append('folder', folder)
  return api('/api/admin/media', { method: 'POST', body: form })
}
