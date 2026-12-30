'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_UPLOAD_BYTES, MEDIA_FOLDERS } from '@/lib/cms/media'
import { useShell } from './AdminShell'
import { api, uploadFile } from './api'
import { Btn, Notice } from './ui'

type MediaFile = { path: string; name: string; folder: string; size: number | null; contentType: string | null; url: string }

function formatSize(bytes: number | null) {
  if (bytes == null) return ''
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function MediaLibrary() {
  const router = useRouter()
  const { say } = useShell()
  const [files, setFiles] = useState<MediaFile[] | null>(null)
  const [folder, setFolder] = useState('all')
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>()
  const uploadFolder = folder === 'all' ? 'misc' : folder

  const load = useCallback(async () => {
    try {
      setFiles(await api('/api/admin/media'))
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
    return () => clearTimeout(copyTimer.current)
  }, [load])

  async function upload(list: File[]) {
    if (busy || !list.length) return
    const small = list.filter((f) => f.size <= MAX_UPLOAD_BYTES)
    setError(small.length < list.length ? 'Files must be 5 MB or smaller. Larger ones were skipped.' : null)
    if (!small.length) return
    setBusy(true)
    let done = 0
    try {
      for (const file of small) {
        await uploadFile(file, uploadFolder)
        done++
      }
    } catch (e) {
      setError((e as Error).message)
    }
    if (done) {
      await load()
      say(done === 1 ? 'File uploaded.' : `${done} files uploaded.`)
      router.refresh() // updates the count in the navigation
    }
    setBusy(false)
  }

  async function remove(file: MediaFile) {
    setBusy(true)
    setError(null)
    try {
      await api(`/api/admin/media?path=${encodeURIComponent(file.path)}`, { method: 'DELETE' })
      setFiles((prev) => prev?.filter((f) => f.path !== file.path) ?? null)
      setAsking(null)
      say('File deleted.')
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function copy(file: MediaFile) {
    try {
      await navigator.clipboard.writeText(file.url)
    } catch {
      setError('The browser blocked copying to the clipboard.')
      return
    }
    setCopied(file.path)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(null), 1600)
  }

  const shown = files?.filter((f) => folder === 'all' || f.folder === folder)

  return (
    <div className="ad-up">
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(Array.from(e.dataTransfer.files)) }}
        className={`flex cursor-pointer flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[10px] border border-dashed bg-sur p-6 transition-colors ${over ? 'border-acc' : 'border-mut'}`}
      >
        <span>
          <span className="wide block text-lg">{busy ? 'Working' : 'Drop files here, or choose them'}</span>
          <span className="text-[15px] text-mut">Images, icons or PDFs up to 5 MB. They go into the {uploadFolder} folder.</span>
        </span>
        <input
          type="file"
          multiple
          accept="image/*,.ico,application/pdf"
          disabled={busy}
          onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = '' }}
          className="max-w-[280px] text-sm text-mut"
        />
      </label>

      <div role="group" aria-label="Folder" className="my-5 flex flex-wrap gap-2">
        {['all', ...MEDIA_FOLDERS].map((f) => (
          <Btn key={f} variant={folder === f ? 'primary' : 'secondary'} aria-pressed={folder === f} onClick={() => setFolder(f)}>
            {f === 'all' ? 'All files' : f}
            <span className="font-mono text-[13px] opacity-80">{files?.filter((x) => f === 'all' || x.folder === f).length}</span>
          </Btn>
        ))}
      </div>

      {error && <div className="mb-5"><Notice kind="error">{error}</Notice></div>}
      {files === null && !error && <p className="text-mut">Loading</p>}
      {shown?.length === 0 && <p className="text-mut">No files here yet.</p>}

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(212px,100%),1fr))] gap-3">
        {shown?.map((file) => {
          const isLogo = ['logos', 'tech', 'social', 'site'].includes(file.folder)
          const ask = asking === file.path
          return (
            <li key={file.path} className="ad-media flex flex-col overflow-hidden rounded-[10px] bg-sur">
              <div className={`grid h-[132px] place-items-center overflow-hidden ${isLogo ? 'bg-white' : 'bg-[#0b0c0e]'}`}>
                {file.contentType === 'application/pdf' ? (
                  <span className={`display text-[40px] ${isLogo ? 'text-[#0b0c0e]' : 'text-[#f2f3f5]'}`}>PDF</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.url} alt="" loading="lazy" className={`h-[132px] w-full ${isLogo ? 'p-6' : ''} ${file.folder === 'projects' ? 'object-cover' : 'object-contain'}`} />
                )}
              </div>
              <div className="px-3 pb-2 pl-3.5 pt-3">
                <div className="truncate text-sm font-semibold" title={file.path}>{file.name}</div>
                <div className="font-mono text-xs text-mut">{[file.folder, formatSize(file.size)].filter(Boolean).join(', ')}</div>
                {ask && <p role="alert" className="mt-2 text-[13px] leading-[1.4] text-bad">Anything using this URL will show a broken image.</p>}
                <div className="-ml-3 -mr-1 mt-1 flex justify-between">
                  {ask
                    ? <Btn variant="ghost" onClick={() => setAsking(null)}>Keep</Btn>
                    : <Btn variant="ghost" onClick={() => copy(file)}>{copied === file.path ? 'Copied' : 'Copy URL'}</Btn>}
                  <Btn variant="danger" disabled={busy} onClick={() => (ask ? remove(file) : setAsking(file.path))}>{ask ? 'Delete file' : 'Delete'}</Btn>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
