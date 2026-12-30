import 'server-only'
import { cache } from 'react'
import { checkAdmin } from '@/lib/auth'
import { ENTITIES } from './entities'
import { MEDIA_BUCKET, MEDIA_FOLDERS } from './media'

/** Rows per collection plus uploaded files, for the admin navigation and dashboard. */
export const getAdminCounts = cache(async (): Promise<Record<string, number>> => {
  const admin = await checkAdmin()
  if (!admin.ok) return {}

  const counts: Record<string, number> = {}
  const collections = ENTITIES.filter((e) => e.kind === 'collection').map(async (e) => {
    const { count } = await admin.supabase.from(e.table).select('*', { count: 'exact', head: true })
    if (count != null) counts[e.key] = count
  })
  const folders = MEDIA_FOLDERS.map(async (folder) => {
    const { data } = await admin.supabase.storage.from(MEDIA_BUCKET).list(folder, { limit: 1000 })
    return (data ?? []).filter((f) => f.id).length
  })
  const [files] = await Promise.all([Promise.all(folders), ...collections])
  counts.media = files.reduce((a, b) => a + b, 0)
  return counts
})
