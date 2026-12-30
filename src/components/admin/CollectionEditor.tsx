'use client'

import React, { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { EntityDef } from '@/lib/cms/entities'
import { useShell } from './AdminShell'
import { api } from './api'
import { EntityForm } from './EntityForm'
import { isPhotoField } from './FieldInput'
import { Btn, PageHeader, Switch } from './ui'

type Row = Record<string, any>

const PITCH = 74 // row height plus gap; rows are absolutely placed so reordering can glide

const GRIP_DOTS = [4, 10, 16].flatMap((cy) => [3, 9].map((cx) => ({ cx, cy })))

function moveTo(rows: Row[], id: string, to: number) {
  const next = rows.filter((r) => r.id !== id)
  next.splice(to, 0, rows.find((r) => r.id === id)!)
  return next
}

export function CollectionEditor({ entity, initial, initialEdit }: { entity: EntityDef; initial: Row[]; initialEdit?: string }) {
  const router = useRouter()
  const { guard, say } = useShell()
  const [rows, setRowsState] = useState(initial)
  const [editing, setEditing] = useState<string | null>(initialEdit ?? null)
  const [dragged, setDragged] = useState<{ id: string; y: number } | null>(null)
  const drag = useRef<{ id: string; startY: number; top: number; before: Row[] } | null>(null)
  const latest = useRef(initial) // pointer events can outrun renders
  const queue = useRef<Promise<void>>(Promise.resolve())
  const domOrder = useRef<string[]>(initial.map((r) => r.id))

  const titleField = entity.titleField ?? entity.fields[0].name
  const imageField = entity.fields.find((f) => f.type === 'image')?.name
  const photo = !!imageField && isPhotoField(imageField)
  const editingRow = rows.find((r) => r.id === editing)

  function setRows(next: Row[]) {
    latest.current = next
    setRowsState(next)
  }
  const patchRow = (row: Row) => setRows(latest.current.map((r) => (r.id === row.id ? row : r)))

  // Saves run one after another so quick successive moves can't land out of order.
  function saveOrder(before: Row[]) {
    const ids = latest.current.map((r) => r.id)
    queue.current = queue.current.then(async () => {
      try {
        await api(`/api/admin/${entity.key}/reorder`, { method: 'POST', json: { ids } })
        say('Order saved.')
      } catch (e) {
        setRows(before.map((b) => latest.current.find((r) => r.id === b.id)).filter(Boolean) as Row[])
        say(`Order not saved: ${(e as Error).message}`)
      }
    })
  }

  function startDrag(e: React.PointerEvent<HTMLButtonElement>, row: Row, index: number) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: row.id, startY: e.clientY, top: index * PITCH, before: latest.current }
    setDragged({ id: row.id, y: index * PITCH })
  }

  function onDrag(e: React.PointerEvent) {
    const d = drag.current
    if (!d) return
    const last = latest.current.length - 1
    const y = Math.max(-12, Math.min(last * PITCH + 12, d.top + e.clientY - d.startY))
    const to = Math.max(0, Math.min(last, Math.round(y / PITCH)))
    setDragged({ id: d.id, y })
    if (latest.current[to].id !== d.id) setRows(moveTo(latest.current, d.id, to))
  }

  function endDrag() {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragged(null)
    if (latest.current.some((r, i) => r.id !== d.before[i]?.id)) saveOrder(d.before)
  }

  function onGripKey(e: React.KeyboardEvent, row: Row, index: number) {
    const to = index + (e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0)
    if (to === index) return
    e.preventDefault()
    if (to < 0 || to >= rows.length) return
    const before = latest.current
    setRows(moveTo(before, row.id, to))
    saveOrder(before)
  }

  async function togglePublished(row: Row) {
    const on = !row.is_published
    patchRow({ ...row, is_published: on })
    try {
      patchRow(await api(`/api/admin/${entity.key}/${row.id}`, { method: 'PATCH', json: { is_published: on } }))
      say(on ? `${row[titleField]} is live.` : `${row[titleField]} is now a draft.`)
    } catch (e) {
      patchRow(row)
      say(`Not changed: ${(e as Error).message}`)
    }
  }

  async function submit(payload: Row) {
    if (editingRow) {
      const updated = await api(`/api/admin/${entity.key}/${editingRow.id}`, { method: 'PATCH', json: payload })
      patchRow(updated)
      say('Saved. The live site has been refreshed.')
      return updated
    }
    const created = await api(`/api/admin/${entity.key}`, { method: 'POST', json: payload })
    setRows([...latest.current, created])
    setEditing(created.id)
    say('Saved. The live site has been refreshed.')
    router.refresh() // updates the counts in the navigation
    return created
  }

  async function remove(row: Row) {
    await api(`/api/admin/${entity.key}/${row.id}`, { method: 'DELETE' })
    setRows(latest.current.filter((r) => r.id !== row.id))
    setEditing(null)
    say('Deleted.')
    router.refresh()
  }

  // A stable DOM order keeps the drag's pointer capture and lets rows animate to their new place.
  // It starts as the saved order, so tabbing follows what is on screen; new rows go last.
  for (const r of rows) if (!domOrder.current.includes(r.id)) domOrder.current.push(r.id)
  const stable = [...rows].sort((a, b) => domOrder.current.indexOf(a.id) - domOrder.current.indexOf(b.id))

  return (
    <>
      <PageHeader title={entity.label} blurb={entity.description}>
        <Btn onClick={() => guard(() => setEditing('new'))}>Add {entity.noun}</Btn>
      </PageHeader>

      <div className="ad-up flex flex-col items-start gap-6 panel:flex-row">
        <div className="w-full min-w-0 flex-1 self-stretch">
          {rows.length === 0 && <p className="text-mut">Nothing here yet.</p>}
          <div className="relative" style={{ height: rows.length * PITCH }}>
            {stable.map((row) => {
              const index = rows.indexOf(row)
              const isDragged = dragged?.id === row.id
              const image = imageField && row[imageField]
              return (
                <div
                  key={row.id}
                  className={`ad-row ${isDragged ? 'drag' : ''} ${editing === row.id ? 'on' : ''}`}
                  style={{ transform: `translateY(${isDragged ? dragged.y : index * PITCH}px)` }}
                >
                  <div className="flex h-full items-center gap-3 pl-1 pr-4">
                    <button
                      type="button"
                      onPointerDown={(e) => startDrag(e, row, index)}
                      onPointerMove={onDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                      onKeyDown={(e) => onGripKey(e, row, index)}
                      aria-label={`Reorder ${row[titleField]}, position ${index + 1} of ${rows.length}`}
                      className="ad-grip grid h-14 w-11 flex-none place-items-center text-mut"
                    >
                      <svg width="12" height="20" viewBox="0 0 12 20" fill="currentColor" aria-hidden="true">
                        {GRIP_DOTS.map((dot) => <circle key={`${dot.cx}-${dot.cy}`} {...dot} r="1.6" />)}
                      </svg>
                    </button>
                    {imageField && (
                      <div className={`h-11 w-[68px] flex-none overflow-hidden rounded-[5px] ${!image ? 'bg-line' : photo ? 'bg-[#111215]' : 'bg-white'}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {image && <img src={image} alt="" draggable={false} className={`h-11 w-[68px] ${photo ? 'object-cover' : 'object-contain'}`} />}
                      </div>
                    )}
                    <button type="button" onClick={() => editing !== row.id && guard(() => setEditing(row.id))} className="h-full min-w-0 flex-1 text-left">
                      <span className="block font-semibold leading-tight panel:truncate panel:leading-normal">{row[titleField]}</span>
                      {entity.subtitleField && <span className="hidden truncate text-sm text-mut panel:block">{row[entity.subtitleField]}</span>}
                    </button>
                    <span className="hidden w-9 text-right text-sm text-mut panel:block">{row.is_published ? 'Live' : 'Draft'}</span>
                    <Switch checked={!!row.is_published} label={`Publish ${row[titleField]}`} onChange={() => togglePublished(row)} />
                  </div>
                </div>
              )
            })}
          </div>
          {rows.length > 1 && <p className="mt-3 text-sm text-mut">Drag to reorder, or focus a handle and use the up and down arrow keys.</p>}
        </div>

        {(editingRow || editing === 'new') && (
          <EntityForm
            key={editing}
            className="ad-slide"
            entity={entity}
            row={editingRow}
            title={`${editingRow ? 'Edit' : 'New'} ${entity.noun}`}
            onSubmit={submit}
            onClose={() => setEditing(null)}
            onDelete={editingRow ? () => remove(editingRow) : undefined}
          />
        )}
      </div>
    </>
  )
}
