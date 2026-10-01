// Unit tests for the CMS validation + formatting logic.
// Run: npm test  (Node >= 22.6 type stripping, no extra deps)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ENTITIES, getEntity } from '../src/lib/cms/entities.ts'
import { validatePayload, isSafeUrl } from '../src/lib/cms/validation.ts'
import { formatDateRange, formatSingleDate } from '../src/lib/cms/format.ts'

const projects = getEntity('projects')!
const hero = getEntity('hero')!
const experience = getEntity('experience')!
const settings = getEntity('site-settings')!

test('every entity has a unique key and table, and collections have is_published', () => {
  assert.equal(new Set(ENTITIES.map((e) => e.key)).size, ENTITIES.length)
  assert.equal(new Set(ENTITIES.map((e) => e.table)).size, ENTITIES.length)
  for (const e of ENTITIES.filter((e) => e.kind === 'collection')) {
    assert.ok(e.fields.some((f) => f.name === 'is_published'), `${e.key} missing is_published`)
  }
})

test('isSafeUrl allows paths, http(s), mailto and blocks script-ish schemes', () => {
  for (const ok of ['/assets/a.png', '/projects', 'https://x.com', 'http://x.com', 'mailto:a@b.co']) assert.ok(isSafeUrl(ok), ok)
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,hi', '//evil.com', 'ftp://x', 'not a url']) assert.ok(!isSafeUrl(bad), bad)
})

test('create requires required fields', () => {
  const r = validatePayload(projects, { description: 'x' }, { partial: false })
  assert.equal(r.ok, false)
  if (!r.ok) assert.match(r.issues.title, /required/)
})

test('create strips unknown keys (id, sort_order) and turns empty strings into null', () => {
  const r = validatePayload(projects, { id: 'hack', sort_order: 99, title: ' New ', github_url: '', is_published: false }, { partial: false })
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.deepEqual(r.data, { title: 'New', github_url: null, is_published: false })
  }
})

test('url fields reject javascript: URLs', () => {
  const r = validatePayload(projects, { title: 'x', live_url: 'javascript:alert(1)' }, { partial: false })
  assert.equal(r.ok, false)
  if (!r.ok) assert.ok(r.issues.live_url)
})

test('partial update only validates provided keys', () => {
  const r = validatePayload(projects, { is_published: true }, { partial: true })
  assert.deepEqual(r, { ok: true, data: { is_published: true } })
})

test('partial update cannot blank a required field', () => {
  const r = validatePayload(projects, { title: '   ' }, { partial: true })
  assert.equal(r.ok, false)
})

test('empty partial update is rejected', () => {
  assert.equal(validatePayload(projects, { nope: 1 }, { partial: true }).ok, false)
})

test('non-object bodies are rejected', () => {
  for (const body of [null, undefined, 'str', [1, 2]]) assert.equal(validatePayload(projects, body, { partial: false }).ok, false)
})

test('tags must be an array of strings', () => {
  assert.equal(validatePayload(hero, { headline: 'Hi', role_tags: ['JAVA', 'Cloud'] }, { partial: false }).ok, true)
  assert.equal(validatePayload(hero, { headline: 'Hi', role_tags: 'JAVA' }, { partial: false }).ok, false)
})

test('dates must be YYYY-MM-DD; email must be valid', () => {
  assert.equal(validatePayload(experience, { role: 'Dev', start_date: '2026-01-05' }, { partial: false }).ok, true)
  assert.equal(validatePayload(experience, { role: 'Dev', start_date: '05/01/2026' }, { partial: false }).ok, false)
  assert.equal(validatePayload(settings, { site_title: 'a', brand_name: 'b', contact_email: 'nope' }, { partial: false }).ok, false)
  assert.equal(validatePayload(settings, { site_title: 'a', brand_name: 'b', contact_email: 'a@b.co' }, { partial: false }).ok, true)
})

test('formatDateRange', () => {
  assert.equal(formatDateRange('2026-06-22', null), 'June 22, 2026 - Present')
  assert.equal(formatDateRange('2026-01-05', '2026-04-06'), 'January 5, 2026 - April 6, 2026')
  assert.equal(formatDateRange('2025-06-23', '2025-06-23'), 'June 23, 2025')
  assert.equal(formatDateRange('2026-01-05', null, 'Custom label'), 'Custom label')
  assert.equal(formatDateRange(null, null), '')
})

test('formatSingleDate', () => {
  assert.equal(formatSingleDate('2025-09-22'), 'September 22, 2025')
  assert.equal(formatSingleDate('2025-03-31', 'January - March 2025'), 'January - March 2025')
  assert.equal(formatSingleDate(null), '')
})
