import { NextResponse } from 'next/server'
import { z } from 'zod'
import { checkAdmin, adminError } from '@/lib/auth'
import { json, readJson, resolveEntity, revalidateSite, dbError } from '../../_helpers'

type Ctx = { params: { entity: string } }

const bodySchema = z.object({ ids: z.array(z.uuid()).min(1).max(500) })

// POST /api/admin/:entity/reorder  { ids: [...] } -> sort_order = position + 1
export async function POST(request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  if (entity.kind !== 'collection') return json({ error: 'Only collections can be reordered' }, 405)
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const parsed = bodySchema.safeParse(await readJson(request))
  if (!parsed.success) return json({ error: 'Body must be { ids: uuid[] }' }, 422)

  const results = await Promise.all(
    parsed.data.ids.map((id, index) =>
      admin.supabase.from(entity.table).update({ sort_order: index + 1 }).eq('id', id)
    )
  )
  const failed = results.find((r) => r.error)
  if (failed?.error) return dbError(failed.error)
  revalidateSite()
  return json({ data: { ids: parsed.data.ids } })
}
