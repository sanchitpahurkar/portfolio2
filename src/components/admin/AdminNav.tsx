'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ToggleSwitch } from '@/app/components/ToggleSwitch'
import { ADMIN_ENTITIES } from '@/lib/cms/entities'
import { useShell } from './AdminShell'
import { Btn } from './ui'

const ITEMS = [
  { key: 'dashboard', href: '/admin', label: 'Dashboard' },
  ...ADMIN_ENTITIES.map((e) => ({ key: e.key, href: `/admin/${e.key}`, label: e.label })),
  { key: 'media', href: '/admin/media', label: 'Media library' },
]
const GROUP_STARTS = ['hero', 'sections', 'media']

export function AdminNav({ email, counts }: { email?: string; counts: Record<string, number> }) {
  const pathname = usePathname()
  const router = useRouter()
  const { guard } = useShell()
  const [open, setOpen] = useState(false)

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <aside className="flex flex-none flex-col gap-3.5 border-b border-line px-4 py-3 panel:sticky panel:top-0 panel:h-screen panel:w-[248px] panel:overflow-y-auto panel:border-b-0 panel:px-3.5 panel:py-5">
      <div className="flex items-center justify-between gap-2 pl-3">
        <div className="min-w-0">
          <div className="wide text-[17px]">Portfolio CMS</div>
          {email && <div className="truncate text-[13px] text-mut">{email}</div>}
        </div>
        <Btn variant="secondary" className="panel:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</Btn>
      </div>

      <nav aria-label="Admin" className={`${open ? 'flex' : 'hidden'} flex-1 flex-col gap-px panel:flex`}>
        {ITEMS.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => (guard() ? setOpen(false) : e.preventDefault())}
              className={`ad-nav ${active ? 'on' : ''} ${GROUP_STARTS.includes(item.key) ? 'mt-3.5' : ''}`}
            >
              {item.label}
              <span className="font-mono text-[13px] opacity-80">{counts[item.key]}</span>
            </Link>
          )
        })}
        <div className="mt-auto flex items-center justify-between pl-3 pt-3">
          <button type="button" onClick={() => guard(logout)} className="min-h-11 text-mut transition-colors hover:text-acc">Sign out</button>
          <ToggleSwitch />
        </div>
      </nav>
    </aside>
  )
}
