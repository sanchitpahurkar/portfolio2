'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { getEntity } from '@/lib/cms/entities'
import { useShell } from './AdminShell'
import { api } from './api'
import { CollectionEditor } from './CollectionEditor'
import { EntityForm, initialValues } from './EntityForm'
import { SectionsEditor } from './SectionsEditor'
import { SinglePreview } from './SinglePreview'
import { Notice, PageHeader } from './ui'

type Row = Record<string, any>
type Props = { entityKey: string; initialEdit?: string; portrait: string; email?: string }

export function EntityEditor({ entityKey, initialEdit, portrait, email }: Props) {
  const entity = getEntity(entityKey)!
  const { say } = useShell()
  const [data, setData] = useState<Row | Row[] | null>(null)
  const [draft, setDraft] = useState<Row | null>(null)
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

  if (data !== null && entity.kind === 'collection') {
    return <CollectionEditor entity={entity} initial={data as Row[]} initialEdit={initialEdit} />
  }

  return (
    <>
      <PageHeader title={entity.label} blurb={entity.description} />
      {loadError && <Notice kind="error">Could not load {entity.label}: {loadError}</Notice>}
      {data === null && !loadError && <p className="text-mut">Loading</p>}
      {data !== null && entity.kind === 'keyed' && <SectionsEditor entity={entity} initial={data as Row[]} />}
      {data !== null && entity.kind === 'singleton' && (
        <div className="ad-up flex flex-col items-start gap-6 panel:flex-row">
          <EntityForm
            entity={entity}
            row={data as Row}
            onValues={setDraft}
            onSubmit={async (payload) => {
              const saved = await api(`/api/admin/${entity.key}`, { method: 'PUT', json: payload })
              setData(saved)
              say('Saved. The live site has been refreshed.')
              return saved
            }}
          />
          <SinglePreview entityKey={entity.key} values={draft ?? initialValues(entity.fields, data as Row)} portrait={portrait} email={email} />
        </div>
      )}
    </>
  )
}
