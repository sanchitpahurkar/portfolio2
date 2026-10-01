import { z } from 'zod'
import type { EntityDef, FieldDef } from './entities'

// Relative paths, http(s) and mailto only. Blocks javascript:, data: etc. since these values become hrefs/srcs.
export function isSafeUrl(value: string) {
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:' || protocol === 'mailto:'
  } catch {
    return false
  }
}

const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v)

function fieldSchema(field: FieldDef): z.ZodType {
  const maxLen = field.type === 'markdown' || field.type === 'textarea' ? 5000 : 500
  const str = z.string().trim().max(maxLen)

  let schema: z.ZodType
  switch (field.type) {
    case 'boolean':
      return z.boolean()
    case 'tags':
      return z.array(z.string().trim().min(1).max(100)).max(30)
    case 'url':
    case 'image':
      schema = str.refine(isSafeUrl, 'Must be a /path, http(s):// or mailto: URL')
      break
    case 'email':
      schema = z.email()
      break
    case 'date':
      schema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be a date (YYYY-MM-DD)')
      break
    default:
      schema = str.min(1)
  }

  return field.required
    ? z.preprocess(emptyToNull, schema)
    : z.preprocess(emptyToNull, schema.nullable())
}

export type ValidationResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string; issues: Record<string, string> }

/**
 * Validates a request body against the entity's fields.
 * Unknown keys (id, sort_order, created_at, …) are dropped so clients can't write them.
 * partial=true (PATCH) only validates the keys that are present.
 */
export function validatePayload(entity: EntityDef, body: unknown, { partial }: { partial: boolean }): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Body must be a JSON object', issues: {} }
  }
  const input = body as Record<string, unknown>
  const shape: Record<string, z.ZodType> = {}
  for (const field of entity.fields) {
    if (partial && !(field.name in input)) continue
    // Missing optional fields on create fall back to the column default.
    shape[field.name] = !partial && !field.required && !(field.name in input) ? fieldSchema(field).optional() : fieldSchema(field)
  }

  const result = z.object(shape).safeParse(input)
  if (!result.success) {
    const issues: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? '_')
      const label = entity.fields.find((f) => f.name === key)?.label ?? key
      const raw = input[key]
      const missing = raw == null || (typeof raw === 'string' && raw.trim() === '')
      issues[key] = missing ? `${label} is required` : `${label}: ${issue.message}`
    }
    return { ok: false, error: Object.values(issues).join('; '), issues }
  }

  const data = Object.fromEntries(Object.entries(result.data).filter(([, v]) => v !== undefined))
  if (Object.keys(data).length === 0) {
    return { ok: false, error: 'Nothing to update', issues: {} }
  }
  return { ok: true, data }
}
