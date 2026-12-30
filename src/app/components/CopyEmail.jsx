'use client'

import { useEffect, useRef, useState } from 'react'

export default function CopyEmail({ email, className = '' }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      return // clipboard blocked: the address stays visible to select by hand
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button type="button" onClick={copy} title="Copy email address" className={className}>
      <span aria-live="polite">{copied ? 'Email copied' : email}</span>
    </button>
  )
}
