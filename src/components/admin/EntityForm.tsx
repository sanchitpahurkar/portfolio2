'use client'

import React, { useEffect, useRef, useState } from 'react'
import type { EntityDef, FieldDef } from '@/lib/cms/entities'
import { useShell } from './AdminShell'
import { ApiError } from './api'
import { FieldInput } from './FieldInput'
import { Btn, Notice } from './ui'

const BOOLEAN_DEFAULTS: Record<string, boolean> = { is_published: true, is_visible: true, show_email: true }

export function initialValues(fields: FieldDef[], row?: Record<string, any> | null) {
  return Object.fromEntries(
    fields.map((f) => {
      const v = row?.[f.name]
      if (f.type === 'boolean') return [f.name, v ?? BOOLEAN_DEFAULTS[f.name] ?? false]
      if (f.type === 'tags') return [f.name, Array.isArray(v) ? v.join(', ') : '']
      return [f.name, v ?? '']
    })
  )
}

function toPayload(fields: FieldDef[], values: Record<string, any>) {
  return Object.fromEntries(
    fields.map((f) => {
      const v = values[f.name]
      if (f.type === 'tags') {
        return [f.name, String(v ?? '').split(',').map((t) => t.trim()).filter(Boolean)]
      }
      return [f.name, v]
    })
  )
}

type Props = {
  entity: EntityDef
  row?: Record<string, any> | null
  title?: string
  className?: string
  /** Resolves to the saved row. */
  onSubmit: (payload: Record<string, unknown>) => Promise<Record<string, any>>
  /** Called with the current values on every change, for live previews. */
  onValues?: (values: Record<string, any>) => void
  onClose?: () => void
  onDelete?: () => Promise<void>
}

export function EntityForm({ entity, row, title, className = '', onSubmit, onValues, onClose, onDelete }: Props) {
  const { setDirty, guard, nag } = useShell()
  const [values, setValues] = useState(() => initialValues(entity.fields, row))
  const [changed, setChanged] = useState(false)
  const [issues, setIssues] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const confirmTimer = useRef<ReturnType<typeof setTimeout>>()
  const formRef = useRef<HTMLFormElement>(null)

  function markChanged(on: boolean) {
    setChanged(on)
    setDirty(on)
  }

  useEffect(() => () => {
    setDirty(false)
    clearTimeout(confirmTimer.current)
  }, [setDirty])

  useEffect(() => onValues?.(values), [values, onValues])

  // Below the panel breakpoint an item's form opens under the whole list, so bring it into view.
  const opensUnderList = !!title
  useEffect(() => {
    if (!opensUnderList || window.matchMedia('(min-width: 901px)').matches) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    formRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }, [opensUnderList])

  // The list's own switch can publish the row that is open here; keep unsaved edits, take the new state.
  const published = row?.is_published
  useEffect(() => {
    if (typeof published === 'boolean') setValues((v) => ({ ...v, is_published: published }))
  }, [published])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    setIssues({})
    try {
      await action()
    } catch (err) {
      const fieldIssues = err instanceof ApiError ? err.issues ?? {} : {}
      setIssues(fieldIssues)
      // Messages that belong to a field are shown there.
      if (!entity.fields.some((f) => fieldIssues[f.name])) setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    run(async () => {
      const saved = await onSubmit(toPayload(entity.fields, values))
      setValues(initialValues(entity.fields, saved))
      markChanged(false)
    })
  }

  function discard() {
    markChanged(false)
    if (!row) return onClose?.()
    setIssues({})
    setError(null)
    setValues(initialValues(entity.fields, row))
  }

  function handleDelete() {
    if (!confirming) {
      setConfirming(true)
      confirmTimer.current = setTimeout(() => setConfirming(false), 4000)
      return
    }
    clearTimeout(confirmTimer.current)
    setConfirming(false)
    run(onDelete!)
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={`flex scroll-mt-24 flex-col gap-[18px] self-stretch rounded-[10px] bg-sur p-[22px] panel:w-[440px] panel:flex-none panel:self-start ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="wide text-xl">{title}</h2>
          <button type="button" onClick={() => guard(onClose)} aria-label="Close editor" className="-my-2 -mr-2.5 grid h-11 w-11 place-items-center transition-colors hover:text-acc">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" /></svg>
          </button>
        </div>
      )}
      {entity.fields.map((field) => (
        <FieldInput
          key={field.name}
          field={field}
          value={values[field.name]}
          error={issues[field.name]}
          onChange={(v) => {
            markChanged(true)
            setIssues((prev) => ({ ...prev, [field.name]: '' }))
            setValues((prev) => ({ ...prev, [field.name]: v }))
          }}
        />
      ))}
      {error && <Notice kind="error">{error}</Notice>}
      <div className={`flex flex-wrap items-center gap-2.5 border-t border-line pt-[18px] ${nag ? 'ad-shake' : ''}`}>
        <Btn type="submit" disabled={busy || !changed}>{busy ? 'Working' : row ? 'Save' : 'Create'}</Btn>
        <Btn variant="secondary" disabled={busy || !changed} onClick={discard}>Discard</Btn>
        {onDelete && <Btn variant="danger" disabled={busy} className="ml-auto" onClick={handleDelete}>{confirming ? 'Delete for good' : 'Delete'}</Btn>}
        <p role="status" className="basis-full text-sm text-mut">
          {nag ? 'Save or discard your changes first.' : changed ? 'Unsaved changes' : ''}
        </p>
      </div>
    </form>
  )
}
