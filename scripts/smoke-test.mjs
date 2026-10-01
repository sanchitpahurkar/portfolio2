// End-to-end smoke test for the v3 CMS against a running app + the real Supabase project.
//
//   npm run build && npm start            (or npm run dev)
//   BASE_URL=http://localhost:3000 npm run test:smoke
//
// Reads NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
// from the environment or .env.local. Everything it creates is deleted again at the end.
import { readFileSync, existsSync } from 'node:fs'

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

let passed = 0
let failed = 0
const cleanup = []

async function check(name, fn) {
  try {
    await fn()
    passed++
    console.log(`  ✔ ${name}`)
  } catch (e) {
    failed++
    console.log(`  ✖ ${name}\n      ${e.message}`)
  }
}
function expect(cond, msg) {
  if (!cond) throw new Error(msg)
}

let cookie = ''
async function app(path, { method = 'GET', json, body, headers = {}, redirect = 'manual', auth = true } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect,
    headers: {
      ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : body,
  })
  const setCookies = res.headers.getSetCookie?.() ?? []
  if (setCookies.length) {
    const jar = Object.fromEntries(cookie.split('; ').filter(Boolean).map((c) => c.split(/=(.*)/s).slice(0, 2)))
    for (const c of setCookies) {
      const [pair] = c.split(';')
      const [k, v] = pair.split(/=(.*)/s)
      if (v === '' || /max-age=0/i.test(c)) delete jar[k]
      else jar[k] = v
    }
    cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ')
  }
  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch { data = text }
  return { status: res.status, data, headers: res.headers }
}

async function rest(path, { method = 'GET', json } = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: json ? JSON.stringify(json) : undefined,
  })
  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch { data = text }
  return { status: res.status, data }
}

async function waitFor(fn, tries = 10) {
  for (let i = 0; i < tries; i++) {
    if (await fn()) return true
    await new Promise((r) => setTimeout(r, 500))
  }
  return false
}

console.log(`\nSmoke testing ${BASE}\n`)

console.log('Public site')
for (const path of ['/', '/projects', '/experience', '/certifications', '/about']) {
  await check(`GET ${path} renders`, async () => {
    const r = await app(path, { auth: false })
    expect(r.status === 200, `status ${r.status}`)
  })
}
let content
await check('GET /api/content returns migrated content', async () => {
  const r = await app('/api/content', { auth: false })
  expect(r.status === 200, `status ${r.status}`)
  content = r.data
  expect(content.settings?.brand_name, 'site_settings missing')
  expect(content.hero?.headline, 'hero missing')
  expect(content.projects.length >= 9, `expected >= 9 projects, got ${content.projects.length}`)
  expect(content.experience.length >= 3, `expected >= 3 experiences, got ${content.experience.length}`)
  expect(content.certifications.length >= 8, `expected >= 8 certifications, got ${content.certifications.length}`)
  expect(content.techStack.length >= 12, `expected >= 12 tech items, got ${content.techStack.length}`)
  expect(content.navigation.length >= 5, 'nav links missing')
  expect(content.socials.length >= 3, 'social links missing')
})
await check('home page shows hero headline and brand from the DB', async () => {
  const r = await app('/', { auth: false })
  expect(r.data.includes(content.hero.headline), 'headline not in HTML')
  expect(r.data.includes(content.settings.brand_name), 'brand not in HTML')
})

console.log('\nAccess control (anonymous)')
await check('GET /admin redirects to /admin/login', async () => {
  const r = await app('/admin', { auth: false })
  expect([302, 307].includes(r.status), `status ${r.status}`)
  expect(r.headers.get('location')?.includes('/admin/login'), `location ${r.headers.get('location')}`)
})
await check('GET /api/admin/projects -> 401', async () => {
  const r = await app('/api/admin/projects', { auth: false })
  expect(r.status === 401, `status ${r.status}`)
})
await check('POST /api/admin/projects -> 401', async () => {
  const r = await app('/api/admin/projects', { method: 'POST', json: { title: 'x' }, auth: false })
  expect(r.status === 401, `status ${r.status}`)
})
await check('login with wrong password -> 401', async () => {
  const r = await app('/api/auth/login', { method: 'POST', json: { email: 'nobody@example.com', password: 'wrong' }, auth: false })
  expect(r.status === 401, `status ${r.status}`)
})

if (SUPABASE_URL && ANON) {
  console.log('\nRow level security (direct REST with the anon key)')
  for (const table of ['projects', 'hero', 'site_settings', 'certifications']) {
    await check(`anon cannot insert/update ${table}`, async () => {
      const ins = await rest(table, { method: 'POST', json: table === 'projects' || table === 'certifications' ? { [table === 'projects' ? 'title' : 'name']: 'rls-test' } : { id: 1 } })
      expect(ins.status >= 400, `insert status ${ins.status}`)
      const upd = await rest(`${table}?id=not.is.null`, { method: 'PATCH', json: { updated_at: new Date().toISOString() } })
      expect(upd.status >= 400 || (Array.isArray(upd.data) && upd.data.length === 0), `update changed rows: ${JSON.stringify(upd.data).slice(0, 100)}`)
    })
  }
  await check('anon cannot delete projects', async () => {
    const r = await rest('projects?id=not.is.null', { method: 'DELETE' })
    expect(r.status >= 400 || (Array.isArray(r.data) && r.data.length === 0), 'delete removed rows!')
  })
  await check('anon cannot read admin_users', async () => {
    const r = await rest('admin_users?select=*')
    expect(r.status >= 400 || (Array.isArray(r.data) && r.data.length === 0), 'admin_users leaked')
  })
} else {
  console.log('\n(skipping direct RLS checks: NEXT_PUBLIC_SUPABASE_URL / ANON_KEY not set)')
}

if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  console.log('\nAdmin flow')
  await check('login as admin -> 200 + session cookie', async () => {
    const r = await app('/api/auth/login', { method: 'POST', json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })
    expect(r.status === 200, `status ${r.status} ${JSON.stringify(r.data)}`)
    expect(cookie.includes('auth-token'), 'no auth cookie set')
  })
  await check('GET /admin renders dashboard', async () => {
    const r = await app('/admin')
    expect(r.status === 200, `status ${r.status}`)
    expect(r.data.includes('Dashboard'), 'dashboard not rendered')
  })
  await check('GET /api/admin/<every entity> -> 200', async () => {
    for (const key of ['site-settings', 'hero', 'about', 'contact', 'sections', 'navigation', 'socials', 'tech-stack', 'projects', 'experience', 'certifications']) {
      const r = await app(`/api/admin/${key}`)
      expect(r.status === 200, `${key}: status ${r.status} ${JSON.stringify(r.data)}`)
    }
  })
  await check('unknown entity -> 404', async () => {
    const r = await app('/api/admin/nope')
    expect(r.status === 404, `status ${r.status}`)
  })
  await check('validation: javascript: URL -> 422', async () => {
    const r = await app('/api/admin/projects', { method: 'POST', json: { title: 'x', live_url: 'javascript:alert(1)' } })
    expect(r.status === 422, `status ${r.status}`)
  })

  let draft
  await check('create draft project -> 201', async () => {
    const r = await app('/api/admin/projects', { method: 'POST', json: { title: 'Smoke Test Project', description: 'temp', is_published: false } })
    expect(r.status === 201, `status ${r.status} ${JSON.stringify(r.data)}`)
    draft = r.data.data
    cleanup.push(() => app(`/api/admin/projects/${draft.id}`, { method: 'DELETE' }))
  })
  if (draft && SUPABASE_URL && ANON) {
    await check('draft is hidden from anon REST', async () => {
      const r = await rest(`projects?id=eq.${draft.id}&select=id`)
      expect(Array.isArray(r.data) && r.data.length === 0, 'draft visible to anon')
    })
  }
  if (draft) {
    await check('draft is not on the public site', async () => {
      const r = await app('/api/content', { auth: false })
      expect(!r.data.projects.some((p) => p.id === draft.id), 'draft is public')
    })
    await check('publish -> appears on the public site (revalidation)', async () => {
      const r = await app(`/api/admin/projects/${draft.id}`, { method: 'PATCH', json: { is_published: true } })
      expect(r.status === 200, `status ${r.status}`)
      const ok = await waitFor(async () => {
        const c = await app('/api/content', { auth: false })
        return c.data.projects.some((p) => p.id === draft.id)
      })
      expect(ok, 'published project did not appear in /api/content')
      const page = await app('/projects', { auth: false })
      expect(page.data.includes('Smoke Test Project'), 'not rendered on /projects')
    })
    await check('reorder: move draft to the top', async () => {
      const list = (await app('/api/admin/projects')).data.data
      const ids = [draft.id, ...list.map((p) => p.id).filter((id) => id !== draft.id)]
      const r = await app('/api/admin/projects/reorder', { method: 'POST', json: { ids } })
      expect(r.status === 200, `status ${r.status}`)
      const after = (await app('/api/admin/projects')).data.data
      expect(after[0].id === draft.id, 'order not applied')
      // restore the original order
      cleanup.unshift(() => app('/api/admin/projects/reorder', { method: 'POST', json: { ids: list.map((p) => p.id).filter((id) => id !== draft.id) } }))
    })
    await check('delete -> 200, second delete -> 404', async () => {
      const r = await app(`/api/admin/projects/${draft.id}`, { method: 'DELETE' })
      expect(r.status === 200, `status ${r.status}`)
      const again = await app(`/api/admin/projects/${draft.id}`, { method: 'DELETE' })
      expect(again.status === 404, `second delete status ${again.status}`)
      cleanup.pop()
    })
  }

  await check('singleton PUT round-trip (hero, unchanged values)', async () => {
    const current = (await app('/api/admin/hero')).data.data
    const r = await app('/api/admin/hero', {
      method: 'PUT',
      json: { headline: current.headline, intro_prefix: current.intro_prefix, highlight_name: current.highlight_name, role_tags: current.role_tags },
    })
    expect(r.status === 200, `status ${r.status} ${JSON.stringify(r.data)}`)
    expect(r.data.data.headline === current.headline, 'headline changed')
  })
  await check('section title PATCH round-trip', async () => {
    const sections = (await app('/api/admin/sections')).data.data
    const s = sections.find((x) => x.key === 'projects')
    const r = await app('/api/admin/sections/projects', { method: 'PATCH', json: { title: s.title } })
    expect(r.status === 200, `status ${r.status}`)
  })

  await check('media: upload PNG, list, delete', async () => {
    // 1x1 transparent PNG
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
    const form = new FormData()
    form.append('file', new Blob([png], { type: 'image/png' }), 'smoke-test.png')
    form.append('folder', 'misc')
    const up = await app('/api/admin/media', { method: 'POST', body: form })
    expect(up.status === 201, `upload status ${up.status} ${JSON.stringify(up.data)}`)
    const { path, url } = up.data.data
    const pub = await fetch(url)
    expect(pub.status === 200, `public URL status ${pub.status}`)
    const list = await app('/api/admin/media?folder=misc')
    expect(list.data.data.some((f) => f.path === path), 'uploaded file not listed')
    const del = await app(`/api/admin/media?path=${encodeURIComponent(path)}`, { method: 'DELETE' })
    expect(del.status === 200, `delete status ${del.status}`)
  })
  await check('media: rejects disallowed file type', async () => {
    const form = new FormData()
    form.append('file', new Blob(['<script>alert(1)</script>'], { type: 'text/html' }), 'x.html')
    form.append('folder', 'misc')
    const r = await app('/api/admin/media', { method: 'POST', body: form })
    expect(r.status === 415, `status ${r.status}`)
  })

  for (const fn of cleanup) await fn().catch(() => {})

  await check('logout -> admin API returns 401 again', async () => {
    await app('/api/auth/logout', { method: 'POST' })
    const r = await app('/api/admin/projects')
    expect(r.status === 401, `status ${r.status}`)
  })
} else {
  console.log('\n(skipping admin flow: ADMIN_EMAIL / ADMIN_PASSWORD not set)')
}

console.log(`\n${passed} passed, ${failed} failed\n`)
process.exit(failed ? 1 : 0)
