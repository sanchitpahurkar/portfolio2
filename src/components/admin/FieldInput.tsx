'use client'

import React, { useRef, useState } from 'react'
import type { FieldDef } from '@/lib/cms/entities'
import { uploadFile } from './api'
import { Btn, inputClass } from './ui'

type Props = {
  field: FieldDef
  value: any
  error?: string
  onChange: (value: any) => void
}

export function FieldInput({ field, value, error, onChange }: Props) {
  const id = `field-${field.name}`

  if (field.type === 'boolean') {
    return (
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-200">
        <input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
        {field.label}
        {field.help && <span className="font-normal text-gray-500">— {field.help}</span>}
      </label>
    )
  }

  let control: React.ReactNode
  switch (field.type) {
    case 'textarea':
    case 'markdown':
      control = (
        <textarea
          id={id}
          rows={field.type === 'markdown' ? 8 : 3}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} ${field.type === 'markdown' ? 'font-mono' : ''}`}
        />
      )
      break
    case 'tags':
      control = (
        <input
          id={id}
          type="text"
          value={Array.isArray(value) ? value.join(', ') : value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )
      break
    case 'image':
      control = <ImageInput id={id} field={field} value={value} onChange={onChange} />
      break
    default:
      control = (
        <input
          id={id}
          type={field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-800 dark:text-gray-200">
        {field.label}
        {field.required && <span className="text-red-600"> *</span>}
      </label>
      {control}
      {field.help && <p className="text-xs text-gray-500">{field.help}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}

function ImageInput({ id, field, value, onChange }: { id: string; field: FieldDef; value: any; onChange: (v: any) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      const { url } = await uploadFile(file, field.folder ?? 'misc')
      onChange(url)
    } catch (e) {
      setUploadError((e as Error).message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-xs text-gray-400">none</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <input
          id={id}
          type="text"
          placeholder="/assets/… or https://…"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.ico"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <Btn variant="secondary" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? 'Uploading…' : 'Upload image'}
          </Btn>
          {value && (
            <Btn variant="ghost" onClick={() => onChange('')}>Clear</Btn>
          )}
          {uploadError && <span className="text-xs text-red-600">{uploadError}</span>}
        </div>
      </div>
    </div>
  )
}
