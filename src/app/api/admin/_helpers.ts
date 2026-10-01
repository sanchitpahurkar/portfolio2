import { NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { getEntity, type EntityDef } from '@/lib/cms/entities'
import { CMS_TAG } from '@/lib/cms/queries'

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function resolveEntity(key: string): EntityDef | NextResponse {
  const entity = getEntity(key)
  return entity ?? json({ error: `Unknown entity "${key}"` }, 404)
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return undefined
  }
}

/** Public pages are cached under one tag; any successful write refreshes them. */
export function revalidateSite() {
  revalidateTag(CMS_TAG)
}

export function dbError(error: { message: string; code?: string }) {
  // 42501 = insufficient privilege (RLS / grants)
  const status = error.code === '42501' ? 403 : 400
  return json({ error: error.message }, status)
}
