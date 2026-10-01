'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ENTITIES } from '@/lib/cms/entities'
import { Btn } from './ui'

export function AdminNav({ email }: { email?: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const items = [
    { href: '/admin', label: 'Dashboard' },
    ...ENTITIES.map((e) => ({ href: `/admin/${e.key}`, label: e.label })),
    { href: '/admin/media', label: 'Media library' },
  ]

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <aside className="flex flex-col gap-4 bg-[#1a1a2e] p-4 text-white md:min-h-screen md:w-60 md:shrink-0">
      <div>
        <Link href="/admin" className="text-lg font-semibold">Portfolio CMS</Link>
        {email && <p className="truncate text-xs text-gray-400">{email}</p>}
      </div>
      <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {items.map((item) => {
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded px-3 py-1.5 text-sm ${active ? 'bg-white/15 font-medium' : 'text-gray-300 hover:bg-white/10'}`}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="flex gap-2 md:mt-auto md:flex-col">
        <a href="/" target="_blank" rel="noopener noreferrer" className="rounded px-3 py-1.5 text-sm text-[#00d4ff] hover:bg-white/10">View site ↗</a>
        <Btn variant="secondary" onClick={logout}>Sign out</Btn>
      </div>
    </aside>
  )
}
