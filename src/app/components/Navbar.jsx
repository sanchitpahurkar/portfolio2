'use client';

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ToggleSwitch } from './ToggleSwitch'

const externalProps = (link) => (link.is_external ? { target: '_blank', rel: 'noopener noreferrer' } : {})

export default function Navbar({ brandName, links = [] }) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => setIsOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-20 bg-bg">
      <nav aria-label="Main" className="shell flex min-h-[76px] items-center justify-between gap-6">
        <Link href="/" className="wide inline-flex min-h-11 items-center text-lg">{brandName}</Link>

        <div className="flex items-center gap-3 desk:gap-8">
          <div className="hidden gap-8 desk:flex">
            {links.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                {...externalProps(link)}
                aria-current={pathname === link.href ? 'page' : undefined}
                className="underlink"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <ToggleSwitch />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
            aria-expanded={isOpen}
            className="flex h-11 w-11 items-center justify-center desk:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={isOpen ? 'M5 5l14 14M19 5L5 19' : 'M3 8h18M3 16h18'} />
            </svg>
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="ad-up absolute inset-x-0 top-[76px] flex flex-col border-b border-line bg-bg px-5 pb-7 pt-2 text-[40px] desk:hidden">
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              {...externalProps(link)}
              onClick={() => setIsOpen(false)}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="display py-3"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
