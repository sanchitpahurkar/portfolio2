'use client'

import React, { useEffect, useState } from 'react'
import type { EntityDef } from '@/lib/cms/entities'
import { useShell } from './AdminShell'
import { api } from './api'
import { Btn, Notice, Switch, inputClass } from './ui'

type Row = Record<string, any>

/** All section titles in one form; only the rows that changed are saved. */
export function SectionsEditor({ entity, initial }: { entity: EntityDef; initial: Row[] }) {
  const { setDirty, nag, say } = useShell()
  const [rows, setRows] = useState(initial)
  const [edited, setEdited] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pk = entity.primaryKey!

  useEffect(() => () => setDirty(false), [setDirty])

  function change(key: string, patch: Row) {
    setRows((prev) => prev.map((r) => (r[pk] === key ? { ...r, ...patch } : r)))
    setEdited((prev) => (prev.includes(key) ? prev : [...prev, key]))
    setDirty(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      for (const row of rows.filter((r) => edited.includes(r[pk]))) {
        const json = Object.fromEntries(entity.fields.map((f) => [f.name, row[f.name]]))
        await api(`/api/admin/${entity.key}/${encodeURIComponent(row[pk])}`, { method: 'PATCH', json })
      }
      setEdited([])
      setDirty(false)
      say('Saved. The live site has been refreshed.')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save} className="ad-up flex flex-col gap-2">
      {rows.map((row) => (
        <div key={row[pk]} className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] items-end gap-x-5 gap-y-4 rounded-[10px] bg-sur px-5 py-[18px]">
          <div className="self-center font-mono text-[13px] text-mut">{row[pk]}</div>
          <label className="text-sm font-semibold">
            Title
            <input className={`${inputClass} mt-1.5`} required value={row.title ?? ''} onChange={(e) => change(row[pk], { title: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">
            Subtitle
            <input className={`${inputClass} mt-1.5`} value={row.subtitle ?? ''} onChange={(e) => change(row[pk], { subtitle: e.target.value })} />
          </label>
          <div className="flex min-h-[46px] items-center gap-3">
            <Switch checked={!!row.is_visible} label={`Show ${row.title}`} onChange={(on) => change(row[pk], { is_visible: on })} />
            {row.is_visible ? 'Visible' : 'Hidden'}
          </div>
        </div>
      ))}
      {error && <Notice kind="error">{error}</Notice>}
      <div className={`mt-3 flex items-center gap-4 ${nag ? 'ad-shake' : ''}`}>
        <Btn type="submit" disabled={busy || !edited.length}>{busy ? 'Saving' : 'Save titles'}</Btn>
        <p role="status" className="text-sm text-mut">{nag ? 'Save your changes first.' : edited.length ? 'Unsaved changes' : ''}</p>
      </div>
    </form>
  )
}
