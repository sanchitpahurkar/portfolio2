'use client';

import Link from 'next/link'
import { useState } from 'react'
import { ToggleSwitch } from './ToggleSwitch'

export default function Navbar({ brandName, links = [] }) {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  return (
    <nav className="relative flex justify-between items-center p-5 bg-[#1a1a2e]">
      {/* Logo */}
      <div className="text-xl font-semibold text-white">
        <Link href="/">{brandName}</Link>
      </div>

      {/* Hamburger Icon (Visible only on small screens) */}
      <div className="block sm:hidden flex gap-4">
        <ToggleSwitch/>
        <button
          onClick={toggleMenu}
          className="text-[#00d4ff] focus:outline-none"
        >
          {isOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          )}
        </button>
        
      </div>

      {/* Nav Links for Small Devices */}
      <div
        className={`${
          isOpen ? 'block' : 'hidden'
        } absolute top-full left-0 w-full text-white shadow-lg sm:hidden  z-50`}
      >
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            {...(link.is_external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            onClick={() => setIsOpen(false)}
            className="block py-2 px-4 border-b bg-[#1a1a2e]"
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Nav Links for Medium and Large Devices */}
      <div className="hidden sm:flex sm:gap-10 sm:items-center text-white">
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            {...(link.is_external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="py-0 px-0"
          >
            {link.label}
          </Link>
        ))}
        <ToggleSwitch/>
      </div>

      {/* Theme Toggle */}
      
    </nav>
  )
}