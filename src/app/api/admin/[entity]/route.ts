import { NextResponse } from 'next/server'
import { checkAdmin, adminError } from '@/lib/auth'
import { validatePayload } from '@/lib/cms/validation'
import { json, readJson, resolveEntity, revalidateSite, dbError } from '../_helpers'

type Ctx = { params: { entity: string } }

// GET /api/admin/:entity -> singleton row, or every row of a collection (drafts included)
export async function GET(_request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  if (entity.kind === 'singleton') {
    const { data, error } = await admin.supabase.from(entity.table).select('*').eq('id', 1).maybeSingle()
    if (error) return dbError(error)
    return json({ data })
  }

  let query = admin.supabase.from(entity.table).select('*')
  query = entity.kind === 'keyed'
    ? query.order(entity.primaryKey!, { ascending: true })
    : query.order('sort_order', { ascending: true }).order('created_at', { ascending: true })
  const { data, error } = await query
  if (error) return dbError(error)
  return json({ data })
}

// PUT /api/admin/:entity -> replace the singleton row
export async function PUT(request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  if (entity.kind !== 'singleton') return json({ error: 'PUT is only supported for singletons' }, 405)
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const parsed = validatePayload(entity, await readJson(request), { partial: false })
  if (!parsed.ok) return json(parsed, 422)

  const { data, error } = await admin.supabase
    .from(entity.table)
    .upsert({ id: 1, ...parsed.data })
    .select()
    .single()
  if (error) return dbError(error)
  revalidateSite()
  return json({ data })
}

// POST /api/admin/:entity -> create a collection item (appended to the end)
export async function POST(request: Request, { params }: Ctx) {
  const entity = resolveEntity(params.entity)
  if (entity instanceof NextResponse) return entity
  if (entity.kind !== 'collection') return json({ error: 'POST is only supported for collections' }, 405)
  const admin = await checkAdmin()
  if (!admin.ok) return adminError(admin)

  const parsed = validatePayload(entity, await readJson(request), { partial: false })
  if (!parsed.ok) return json(parsed, 422)

  const { data: last } = await admin.supabase
    .from(entity.table)
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await admin.supabase
    .from(entity.table)
    .insert({ ...parsed.data, sort_order: (last?.sort_order ?? 0) + 1 })
    .select()
    .single()
  if (error) return dbError(error)
  revalidateSite()
  return json({ data }, 201)
}
