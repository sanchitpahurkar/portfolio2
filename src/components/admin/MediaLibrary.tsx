'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { api, uploadFile } from './api'
import { Btn, Card, Notice, inputClass } from './ui'

type MediaFile = { path: string; name: string; folder: string; size: number | null; contentType: string | null; url: string }

const FOLDERS = ['misc', 'site', 'profile', 'social', 'tech', 'projects', 'logos', 'docs']

export function MediaLibrary() {
  const [files, setFiles] = useState<MediaFile[] | null>(null)
  const [folder, setFolder] = useState('misc')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      setFiles(await api('/api/admin/media'))
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function upload(list: FileList | null) {
    if (!list?.length) return
    setBusy(true)
    setError(null)
    try {
      for (const file of Array.from(list)) await uploadFile(file, folder)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function remove(file: MediaFile) {
    if (!window.confirm(`Delete ${file.path}? Anything still using this URL will show a broken image.`)) return
    setBusy(true)
    setError(null)
    try {
      await api(`/api/admin/media?path=${encodeURIComponent(file.path)}`, { method: 'DELETE' })
      setFiles((prev) => prev?.filter((f) => f.path !== file.path) ?? null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function copy(url: string) {
    await navigator.clipboard.writeText(url)
    setCopied(url)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="media-folder" className="text-sm font-medium text-gray-800 dark:text-gray-200">Folder</label>
          <select id="media-folder" value={folder} onChange={(e) => setFolder(e.target.value)} className={inputClass}>
            {FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <input ref={fileRef} type="file" multiple accept="image/*,.ico,application/pdf" className="hidden" onChange={(e) => upload(e.target.files)} />
        <Btn disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? 'Working…' : 'Upload files'}</Btn>
        <p className="text-xs text-gray-500">Images, icons or PDFs up to 5 MB.</p>
      </Card>

      {error && <Notice kind="error">{error}</Notice>}
      {files === null && !error && <p className="text-sm text-gray-500">Loading…</p>}
      {files?.length === 0 && <p className="text-sm text-gray-500">No files uploaded yet.</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {files?.map((file) => (
          <Card key={file.path} className="flex flex-col gap-2 p-3">
            <div className="flex h-28 items-center justify-center overflow-hidden rounded bg-gray-50 dark:bg-gray-800">
              {file.contentType === 'application/pdf' ? (
                <span className="text-sm text-gray-500">PDF</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file.url} alt={file.name} className="max-h-full max-w-full object-contain" />
              )}
            </div>
            <p className="truncate text-xs text-gray-700 dark:text-gray-300" title={file.path}>{file.path}</p>
            <div className="flex gap-2">
              <Btn variant="secondary" className="flex-1" onClick={() => copy(file.url)}>{copied === file.url ? 'Copied' : 'Copy URL'}</Btn>
              <Btn variant="danger" disabled={busy} onClick={() => remove(file)}>Delete</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
