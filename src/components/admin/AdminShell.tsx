'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

type Shell = {
  /** Marks the open form as having unsaved changes. */
  setDirty: (dirty: boolean) => void
  /** Runs fn, or points at the save bar when there are unsaved changes. Returns whether it ran. */
  guard: (fn?: () => void) => boolean
  /** True briefly after a blocked action; shakes the save bar. */
  nag: boolean
  /** Shows a short confirmation at the bottom of the screen. */
  say: (message: string) => void
}

const ShellContext = createContext<Shell | null>(null)

export function useShell() {
  const shell = useContext(ShellContext)
  if (!shell) throw new Error('useShell must be used inside <AdminShell>')
  return shell
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const dirty = useRef(false)
  const [nag, setNag] = useState(false)
  const [toast, setToast] = useState('')
  const nagTimer = useRef<ReturnType<typeof setTimeout>>()
  const toastTimer = useRef<ReturnType<typeof setTimeout>>()

  const setDirty = useCallback((d: boolean) => { dirty.current = d }, [])

  const guard = useCallback((fn?: () => void) => {
    if (!dirty.current) {
      fn?.()
      return true
    }
    setNag(true)
    clearTimeout(nagTimer.current)
    nagTimer.current = setTimeout(() => setNag(false), 2600)
    return false
  }, [])

  const say = useCallback((message: string) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      clearTimeout(nagTimer.current)
      clearTimeout(toastTimer.current)
    }
  }, [])

  const shell = useMemo(() => ({ setDirty, guard, nag, say }), [setDirty, guard, nag, say])

  return (
    <ShellContext.Provider value={shell}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-7 z-30 flex justify-center px-4">
        {toast && <div key={toast} className="ad-toast rounded-3xl bg-fg px-6 py-[13px] font-semibold text-bg">{toast}</div>}
      </div>
    </ShellContext.Provider>
  )
}
