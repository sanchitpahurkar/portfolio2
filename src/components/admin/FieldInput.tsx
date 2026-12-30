'use client'

import React, { useRef, useState } from 'react'
import type { FieldDef } from '@/lib/cms/entities'
import { uploadFile } from './api'
import { Btn, Switch, inputClass } from './ui'

type Props = {
  field: FieldDef
  value: any
  error?: string
  onChange: (value: any) => void
}

/** Photos and screenshots fill their thumbnail; logos and icons sit whole on white. */
export const isPhotoField = (name: string) => name === 'image_url' || name === 'profile_image_url'

export function FieldInput({ field, value, error, onChange }: Props) {
  const id = `field-${field.name}`
  const note = error || field.help
  const noteId = note ? `${id}-note` : undefined

  if (field.type === 'boolean') {
    return (
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="text-[15px] font-semibold">{field.label}</span>
        <Switch checked={!!value} label={field.label} onChange={onChange} />
      </div>
    )
  }

  const shared = {
    id,
    value: value ?? '',
    'aria-invalid': !!error,
    'aria-describedby': noteId,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    className: inputClass,
  }

  let control: React.ReactNode
  switch (field.type) {
    case 'textarea':
    case 'markdown':
      control = <textarea {...shared} rows={field.type === 'markdown' ? 10 : 3} className={`${inputClass} resize-y`} />
      break
    case 'image':
      control = <ImageInput field={field} value={value} onChange={onChange} input={<input {...shared} type="text" placeholder="/assets/… or https://…" />} />
      break
    default:
      control = <input {...shared} type={field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'} />
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {field.label}{field.required && ' (required)'}
      </label>
      {control}
      {note && <p id={noteId} className={`mt-1.5 text-sm leading-[1.4] ${error ? 'text-bad' : 'text-mut'}`}>{note}</p>}
    </div>
  )
}

function ImageInput({ field, value, onChange, input }: { field: FieldDef; value: any; onChange: (v: any) => void; input: React.ReactNode }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const photo = isPhotoField(field.name)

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
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3.5">
        <div className={`grid h-[72px] w-28 flex-none place-items-center overflow-hidden rounded-lg border border-line text-[13px] text-mut ${value && !photo ? 'bg-white' : 'bg-bg'}`}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className={`h-[70px] w-full ${photo ? 'object-cover' : 'object-contain'}`} />
          ) : 'No image'}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="image/*,.ico" className="hidden" aria-label={`Upload ${field.label}`} onChange={(e) => handleFile(e.target.files?.[0])} />
          <Btn variant="secondary" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? 'Uploading' : 'Upload'}</Btn>
          {value && <Btn variant="ghost" onClick={() => onChange('')}>Clear</Btn>}
        </div>
      </div>
      {input}
      {uploadError && <p role="alert" className="text-sm text-bad">{uploadError}</p>}
    </div>
  )
}
