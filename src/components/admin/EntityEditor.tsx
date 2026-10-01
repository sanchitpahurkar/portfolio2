'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { getEntity } from '@/lib/cms/entities'
import { api } from './api'
import { EntityForm } from './EntityForm'
import { Btn, Card, Notice } from './ui'

type Row = Record<string, any>

export function EntityEditor({ entityKey }: { entityKey: string }) {
  const entity = getEntity(entityKey)!
  const [data, setData] = useState<Row | Row[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/admin/${entity.key}`))
      setLoadError(null)
    } catch (e) {
      setLoadError((e as Error).message)
    }
  }, [entity.key])

  useEffect(() => {
    load()
  }, [load])

  if (loadError) return <Notice kind="error">Could not load {entity.label}: {loadError}</Notice>
  if (data === null) return <p className="text-sm text-gray-500">Loading…</p>

  if (entity.kind === 'singleton') {
    return (
      <Card>
        <EntityForm
          entity={entity}
          row={data as Row}
          onSubmit={async (payload) => {
            setData(await api(`/api/admin/${entity.key}`, { method: 'PUT', json: payload }))
          }}
        />
      </Card>
    )
  }

  if (entity.kind === 'keyed') {
    return (
      <div className="flex flex-col gap-4">
        {(data as Row[]).map((row) => (
          <Card key={row[entity.primaryKey!]}>
            <p className="mb-3 font-mono text-xs uppercase tracking-wide text-gray-500">{row[entity.primaryKey!]}</p>
            <EntityForm
              entity={entity}
              row={row}
              onSubmit={async (payload) => {
                await api(`/api/admin/${entity.key}/${encodeURIComponent(row[entity.primaryKey!])}`, { method: 'PATCH', json: payload })
              }}
            />
          </Card>
        ))}
      </div>
    )
  }

  return <CollectionEditor entityKey={entityKey} rows={data as Row[]} setRows={setData} />
}

function CollectionEditor({
  entityKey,
  rows,
  setRows,
}: {
  entityKey: string
  rows: Row[]
  setRows: (rows: Row[]) => void
}) {
  const entity = getEntity(entityKey)!
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleField = entity.titleField ?? entity.fields[0].name
  const imageField = entity.fields.find((f) => f.type === 'image')?.name

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= rows.length) return
    const next = [...rows]
    ;[next[index], next[target]] = [next[target], next[index]]
    const previous = rows
    setRows(next)
    run(async () => {
      try {
        await api(`/api/admin/${entity.key}/reorder`, { method: 'POST', json: { ids: next.map((r) => r.id) } })
      } catch (e) {
        setRows(previous)
        throw e
      }
    })
  }

  function togglePublished(row: Row) {
    run(async () => {
      const updated = await api(`/api/admin/${entity.key}/${row.id}`, {
        method: 'PATCH',
        json: { is_published: !row.is_published },
      })
      setRows(rows.map((r) => (r.id === row.id ? updated : r)))
    })
  }

  function remove(row: Row) {
    if (!window.confirm(`Delete "${row[titleField]}"? This cannot be undone.`)) return
    run(async () => {
      await api(`/api/admin/${entity.key}/${row.id}`, { method: 'DELETE' })
      setRows(rows.filter((r) => r.id !== row.id))
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{rows.length} item{rows.length === 1 ? '' : 's'}</p>
        {!creating && (
          <Btn onClick={() => { setCreating(true); setEditingId(null) }}>+ Add {entity.label.toLowerCase()}</Btn>
        )}
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {creating && (
        <Card>
          <h3 className="mb-3 font-semibold text-gray-900 dark:text-gray-100">New item</h3>
          <EntityForm
            entity={entity}
            submitLabel="Create"
            onCancel={() => setCreating(false)}
            onSubmit={async (payload) => {
              const created = await api(`/api/admin/${entity.key}`, { method: 'POST', json: payload })
              setRows([...rows, created])
              setCreating(false)
            }}
          />
        </Card>
      )}

      <ul className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <li key={row.id}>
            <Card className="p-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-col">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={busy || index === 0}
                    onClick={() => move(index, -1)}
                    className="px-1 text-gray-500 hover:text-gray-900 disabled:opacity-30 dark:hover:text-white"
                  >▲</button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={busy || index === rows.length - 1}
                    onClick={() => move(index, 1)}
                    className="px-1 text-gray-500 hover:text-gray-900 disabled:opacity-30 dark:hover:text-white"
                  >▼</button>
                </div>
                {imageField && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-50 dark:bg-gray-800">
                    {row[imageField] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row[imageField]} alt="" className="max-h-full max-w-full object-contain" />
                    )}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-900 dark:text-gray-100">{row[titleField]}</p>
                  {!row.is_published && <span className="text-xs font-medium text-amber-600">Draft (hidden from visitors)</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Btn variant="secondary" disabled={busy} onClick={() => togglePublished(row)}>
                    {row.is_published ? 'Unpublish' : 'Publish'}
                  </Btn>
                  <Btn
                    variant="secondary"
                    onClick={() => { setEditingId(editingId === row.id ? null : row.id); setCreating(false) }}
                  >
                    {editingId === row.id ? 'Close' : 'Edit'}
                  </Btn>
                  <Btn variant="danger" disabled={busy} onClick={() => remove(row)}>Delete</Btn>
                </div>
              </div>
              {editingId === row.id && (
                <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                  <EntityForm
                    entity={entity}
                    row={row}
                    onCancel={() => setEditingId(null)}
                    onSubmit={async (payload) => {
                      const updated = await api(`/api/admin/${entity.key}/${row.id}`, { method: 'PATCH', json: payload })
                      setRows(rows.map((r) => (r.id === row.id ? updated : r)))
                    }}
                  />
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
