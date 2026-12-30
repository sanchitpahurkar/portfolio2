'use client'

import React from 'react'

export const inputClass = 'ad-input'

const variants = {
  primary: '',
  secondary: 'pill-o',
  danger: 'pill-bad',
  ghost: 'pill-bad !text-fg',
}

export function Btn({
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button type="button" {...props} className={`pill pill-sm ${variants[variant]} ${className}`} />
}

export function Notice({ kind, children }: { kind: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2.5 text-[15px] ${kind === 'error' ? 'border-bad text-bad' : 'border-line text-fg'}`}>
      {children}
    </div>
  )
}

export function Switch({ checked, label, onChange, disabled }: { checked: boolean; label: string; onChange: (on: boolean) => void; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className="ad-switch" />
}

export function PageHeader({ title, blurb, children }: { title: string; blurb: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="display text-[64px]">{title}</h1>
        <p className="mt-2.5 max-w-[560px] text-mut">{blurb}</p>
      </div>
      <div className="flex gap-2.5">
        <a href="/" target="_blank" rel="noopener noreferrer" className="pill pill-sm pill-o">View site</a>
        {children}
      </div>
    </header>
  )
}
