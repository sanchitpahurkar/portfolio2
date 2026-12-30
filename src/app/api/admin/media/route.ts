import { checkAdmin, adminError } from '@/lib/auth'
import { MAX_UPLOAD_BYTES, MEDIA_BUCKET, MEDIA_FOLDERS } from '@/lib/cms/media'
import { json, dbError } from '../_helpers'

const BUCKET = MEDIA_BUCKET
const MAX_BYTES = MAX_UPLOAD_BYTES
const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon', 'application/pdf'])
const FOLDERS = new Set(MEDIA_FOLDERS)

function publicUrl(supabase: any, path: string) {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl as string
}

// GET /api/admin/media?folder=projects -> files in the bucket (all folders when omitted)
export async function GET(request: Request) {
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const folderParam = new URL(request.url).searchParams.get('folder')
  const folders = folderParam ? [folderParam].filter((f) => FOLDERS.has(f)) : Array.from(FOLDERS)

  const files = []
  for (const folder of folders) {
    const { data, error } = await admin.supabase.storage
      .from(BUCKET)
      .list(folder, { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } })
    if (error) return dbError(error)
    for (const f of data ?? []) {
      if (!f.id) continue // skip folder placeholders
      const path = `${folder}/${f.name}`
      files.push({
        path,
        name: f.name,
        folder,
        size: f.metadata?.size ?? null,
        contentType: f.metadata?.mimetype ?? null,
        createdAt: f.created_at,
        url: publicUrl(admin.supabase, path),
      })
    }
  }
  return json({ data: files })
}

// POST /api/admin/media (multipart: file, folder) -> uploads and returns the public URL
export async function POST(request: Request) {
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  const folder = String(form?.get('folder') || 'misc')
  if (!(file instanceof File)) return json({ error: 'Missing "file"' }, 422)
  if (!FOLDERS.has(folder)) return json({ error: `Invalid folder "${folder}"` }, 422)
  if (!ALLOWED.has(file.type)) return json({ error: `File type ${file.type || 'unknown'} is not allowed` }, 415)
  if (file.size > MAX_BYTES) return json({ error: 'File is larger than 5 MB' }, 413)

  const base = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'
  const ext = (file.name.match(/\.([a-zA-Z0-9]+)$/)?.[1] ?? 'bin').toLowerCase()
  const path = `${folder}/${base}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  const { error } = await admin.supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) return dbError(error)

  return json({ data: { path, url: publicUrl(admin.supabase, path) } }, 201)
}

// DELETE /api/admin/media?path=projects/foo.png
export async function DELETE(request: Request) {
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const path = new URL(request.url).searchParams.get('path') ?? ''
  const [folder, ...rest] = path.split('/')
  if (!FOLDERS.has(folder) || rest.length !== 1 || !rest[0] || path.includes('..')) {
    return json({ error: 'Invalid path' }, 422)
  }

  const { data, error } = await admin.supabase.storage.from(BUCKET).remove([path])
  if (error) return dbError(error)
  if (!data?.length) return json({ error: 'Not found' }, 404)
  return json({ data: { path } })
}
