import { NextResponse } from 'next/server'
import { checkAdmin, adminError } from '@/lib/auth'
import { validatePayload } from '@/lib/cms/validation'
import { json, readJson, resolveEntity, revalidateSite, dbError } from '../../_helpers'

type Ctx = { params: { entity: string; id: string } }

// PATCH /api/admin/:entity/:id -> partial update (also used for the publish toggle)
export async function PATCH(request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  if (entity.kind === 'singleton') return json({ error: 'Use PUT /api/admin/' + entity.key }, 405)
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const parsed = validatePayload(entity, await readJson(request), { partial: true })
  if (!parsed.ok) return json(parsed, 422)

  const pk = entity.primaryKey ?? 'id'
  const { data, error } = await admin.supabase
    .from(entity.table)
    .update(parsed.data)
    .eq(pk, params.id)
    .select()
    .maybeSingle()
  if (error) return dbError(error)
  if (!data) return json({ error: 'Not found' }, 404)
  revalidateSite()
  return json({ data })
}

// DELETE /api/admin/:entity/:id
export async function DELETE(_request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  if (entity.kind !== 'collection') return json({ error: 'DELETE is only supported for collections' }, 405)
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const { data, error } = await admin.supabase
    .from(entity.table)
    .delete()
    .eq('id', params.id)
    .select('id')
  if (error) return dbError(error)
  if (!data?.length) return json({ error: 'Not found' }, 404)
  revalidateSite()
  return json({ data: { id: params.id } })
}
