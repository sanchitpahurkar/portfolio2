'use client'

import React, { useState } from 'react'
import type { EntityDef, FieldDef } from '@/lib/cms/entities'
import { ApiError } from './api'
import { FieldInput } from './FieldInput'
import { Btn, Notice } from './ui'

const BOOLEAN_DEFAULTS: Record<string, boolean> = { is_published: true, is_visible: true, show_email: true }

function initialValues(fields: FieldDef[], row?: Record<string, any> | null) {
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
  submitLabel?: string
  onSubmit: (payload: Record<string, unknown>) => Promise<void>
  onCancel?: () => void
}

export function EntityForm({ entity, row, submitLabel = 'Save', onSubmit, onCancel }: Props) {
  const [values, setValues] = useState(() => initialValues(entity.fields, row))
  const [issues, setIssues] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setIssues({})
    setSaved(false)
    try {
      await onSubmit(toPayload(entity.fields, values))
      setSaved(true)
    } catch (err) {
      setError((err as Error).message)
      if (err instanceof ApiError) setIssues(err.issues ?? {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {entity.fields.map((field) => (
        <FieldInput
          key={field.name}
          field={field}
          value={values[field.name]}
          error={issues[field.name]}
          onChange={(v) => {
            setSaved(false)
            setValues((prev) => ({ ...prev, [field.name]: v }))
          }}
        />
      ))}
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">Saved. The live site has been refreshed.</Notice>}
      <div className="flex gap-2">
        <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : submitLabel}</Btn>
        {onCancel && <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>}
      </div>
    </form>
  )
}
