# Portfolio v2 → v3: Static site to Supabase-backed CMS

| | v2 | v3 |
|---|---|---|
| Content source | Hardcoded arrays/strings in JSX | Supabase Postgres (11 tables) |
| Media | `public/assets` + S3 | Same, plus a Supabase Storage bucket for new uploads |
| Editing content | Edit code → commit → redeploy | `/admin` UI, live within seconds, no redeploy |
| Auth | None | Supabase Auth (email + password), admin allow-list, RLS |
| Rendering | Static (home page client-rendered) | Static/ISR Server Components, revalidated on every save |
| Tests | None | Unit tests (`npm test`) + end-to-end smoke test (`npm run test:smoke`) |

The design for this upgrade is in [`PLAN.md`](../PLAN.md). This document records what was actually built, how to set it up and how it was tested.

---

## 1. Architecture

```
Visitor ──▶ (site) pages ── Server Components, ISR, cache tag "cms"
                 └── src/lib/cms/queries.ts ── anon key, no cookies ──▶ Supabase (RLS: published rows only)

Admin ───▶ /admin/login ──▶ POST /api/auth/login ──▶ Supabase Auth (session cookie) + is_admin() check
           /admin/*  (middleware: session required; layout: is_admin required)
                 └── React client components ──▶ /api/admin/* route handlers
                        ├── checkAdmin(): verified user + admin_users membership
                        ├── zod validation built from src/lib/cms/entities.ts
                        ├── write with the *user's* session ──▶ Supabase (RLS: is_admin())
                        └── revalidateTag('cms') ──▶ public pages rebuilt on next request
```

Main design choices:

- **One config drives everything.** `src/lib/cms/entities.ts` lists every table, its fields and their types. The admin forms, server-side validation and API routing are all generated from it. To add a field, add the column in a migration and one line in this file.
- **Security lives in the database.** Writes use the signed-in user's JWT, not a service-role key. Even if the API or UI had a bug, Postgres RLS only lets `admin_users` members write. The app never uses the service-role key.
- **Public reads stay static.** Public queries use a cookie-less anon client wrapped in `unstable_cache`, so `/`, `/projects` and the other public pages are prerendered (`○` in the build output). Any admin write calls `revalidateTag('cms')`. A one-hour `revalidate` is only a safety net.
- **Graceful degradation.** If Supabase is unreachable or not configured, queries log `[cms] … failed` and return empty values. Failed reads are not cached. The build still succeeds.

---

## 2. Database

Migrations are in `supabase/migrations/` and are applied in order:

| File | Purpose |
|---|---|
| `20261001000001_cms_schema.sql` | Tables, `updated_at` triggers, `admin_users`, `is_admin()` |
| `20261001000002_cms_rls.sql` | RLS on every table, policies, grants, `sort_order` indexes |
| `20261001000003_cms_storage.sql` | Public `portfolio` bucket (5 MB, images + PDF) and admin-only write policies |
| `20261001000004_cms_seed_content.sql` | **Data migration**: all v2 hardcoded content. Safe to re-run (it never duplicates rows). |

### Tables

**Singletons** (exactly one row, `id = 1`):

| Table | Holds | v2 source |
|---|---|---|
| `site_settings` | site title, SEO description, navbar brand, favicon, contact email, Formspree endpoint | `layout.js`, `Navbar.jsx`, `About.jsx`, `ContactForm.jsx` |
| `hero` | headline, intro prefix, highlighted name, role tags | `page.jsx` |
| `about` | heading, bio (markdown), profile image, show-email flag | `About.jsx` |
| `contact_section` | heading, blurb, sub-heading, submit label | `ContactForm.jsx` |
| `page_sections` (keyed by `key`) | titles + visibility of tech_stack / projects / experience / certifications | each page's `<h1>` |

**Collections** (`sort_order`, `is_published`, timestamps):

| Table | Rows seeded | v2 source |
|---|---|---|
| `nav_links` | 5 (incl. Resume, external) | `Navbar.jsx` (was duplicated for mobile and desktop) |
| `social_links` | 3 | `Footer.jsx` |
| `tech_stack` | 12 (with `icon_dark_url` for AWS and GitHub) | `page.jsx` (post-mount list) |
| `projects` | 9 | `ParentComponent.jsx` |
| `experiences` | 3 | `experience/page.jsx` |
| `certifications` | 8 | `certifications/page.tsx` |

Dates are real `date` columns. `date_label` holds the exact v2 display string (e.g. `"Jan 5, 2026 - Apr 6, 2026"`, `"January - March 2025"`), so the site looks identical after migration. Clear the label in admin to auto-format from the dates instead (`"January 5, 2026 - April 6, 2026"`, an empty end date shows `"Present"`).

### Security model

| Role | Can do |
|---|---|
| `anon` (visitors) | `SELECT` singletons and **published** collection rows. Nothing else. |
| `authenticated`, not in `admin_users` | Same as anon. Login via `/api/auth/login` is refused and signed out. |
| `authenticated` in `admin_users` | Full CRUD on content tables, read drafts, upload/list/delete in the `portfolio` bucket |

- `is_admin()` is `SECURITY INVOKER` with an empty `search_path`. It works because a user can only `SELECT` their own `admin_users` row.
- Policies use `(select auth.uid())` / `(select public.is_admin())` so Postgres evaluates them once per query, not per row.
- `admin_users` has no write policies, so nobody can add themselves through the API. Admins are added with SQL (see §4).
- The bucket is public for reads (via public URL). Listing, upload, update and delete require `is_admin()`.

---

## 3. API reference

All `/api/admin/*` routes need an admin session cookie. Without a session they return `401`. A non-admin session gets `403`. Bodies are JSON unless noted. Responses look like `{ data }` or `{ error, issues? }`.

| Method & path | Purpose | Notes |
|---|---|---|
| `POST /api/auth/login` | `{ email, password }` → sets session cookie | `401` bad credentials, `403` not an admin |
| `POST /api/auth/logout` | Clears the session | |
| `GET /api/content` | All published content as JSON | Public, cached, same data the pages use |
| `GET /api/admin/:entity` | Singleton row, or all rows including drafts | `:entity` is a key from `entities.ts`: `site-settings`, `hero`, `about`, `contact`, `sections`, `navigation`, `socials`, `tech-stack`, `projects`, `experience`, `certifications` |
| `PUT /api/admin/:entity` | Replace a singleton | `422` with per-field `issues` on validation errors |
| `POST /api/admin/:entity` | Create a collection item | Appended at the end (`sort_order = max + 1`). Returns `201`. |
| `PATCH /api/admin/:entity/:id` | Partial update (also used to toggle publish) | For `sections`, `:id` is the key (e.g. `projects`) |
| `DELETE /api/admin/:entity/:id` | Delete a collection item | `404` if missing |
| `POST /api/admin/:entity/reorder` | `{ ids: uuid[] }` → `sort_order = index + 1` | |
| `GET /api/admin/media[?folder=]` | List files in the bucket | |
| `POST /api/admin/media` | multipart `file`, `folder` → `{ path, url }` | Image/ICO/PDF only, max 5 MB. Folders: `site profile social tech projects logos docs misc` |
| `DELETE /api/admin/media?path=folder/name` | Delete a file | Path traversal rejected |

Validation (`src/lib/cms/validation.ts`):
- Unknown keys (`id`, `sort_order`, `created_at`…) are stripped, so clients can't write them.
- Empty strings become `null`. Required fields can't be blanked.
- URL/image fields only accept `/relative` paths, `http(s)://` or `mailto:`. This blocks `javascript:` and `data:` links.
- Emails and `YYYY-MM-DD` dates are checked. Tags must be an array of strings.

---

## 4. Setup / deployment

1. **Environment** (`.env.local`, git-ignored; template in `.env.example`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://nwakmgeflstwmlggwhjv.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable/anon key>
   ```
   Add the same two variables in Vercel (Production + Preview).
2. **Apply migrations** 0001 → 0004 using the Supabase MCP `apply_migration` tool, the SQL editor, or `supabase db push`.
3. **Supabase Auth settings:** disable "Allow new users to sign up". Create the admin user under Auth → Users → Add user.
4. **Grant admin:**
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'sanchit.pahurkar@gmail.com';
   ```
5. `npm install && npm run build && npm start`, then go to `/admin`.

**Adding a second admin:** create the user, then run step 4 with their email. **Removing one:** `delete from public.admin_users where user_id = …` (also sign out or delete the auth user to kill live sessions).

---

## 5. Admin UI guide

`/admin/login` → **Dashboard** (cards with item counts) → a sidebar with one page per content type:

- **Site settings, Hero, About, Contact section:** a single form. **Save** writes to the database and refreshes the live site.
- **Section titles:** one small form per section (title, subtitle, visible). Hiding `tech_stack` removes that section from the home page.
- **Navigation, Social links, Tech stack, Projects, Experience, Certifications:** a list with ▲/▼ reordering, **Publish/Unpublish** (drafts are hidden from visitors), **Edit** (inline form), **Delete** (with confirmation) and **+ Add**.
- **Image fields:** paste a URL (`/assets/...`, S3, anything allowed in `next.config.mjs`) or click **Upload image**. The file goes to Supabase Storage and its URL is filled in.
- **Media library:** upload to a folder, preview, **Copy URL**, delete.
- **About bio** supports `**bold**`, `*italic*`, `[link](https://…)` and blank-line paragraphs. It is rendered by `components/Markdown.jsx`, which builds React nodes (no `dangerouslySetInnerHTML`) and drops unsafe link URLs.

`/admin` responses carry `X-Robots-Tag: noindex` and the pages set `robots: noindex`.

---

## 6. File-by-file changes

### New
| Path | What |
|---|---|
| `src/middleware.ts`, `src/lib/supabase/middleware.ts` | Refresh the session; send anonymous users from `/admin/*` to login; `401` for `/api/admin/*` |
| `src/lib/supabase/{env,server,public}.ts` | Env check; cookie-based server client (`@supabase/ssr`); cookie-less public client |
| `src/lib/auth.ts` | `checkAdmin()`: `getUser()` + `rpc('is_admin')` |
| `src/lib/cms/entities.ts` | Content model config (drives forms, validation, API) |
| `src/lib/cms/validation.ts` | zod validation + `isSafeUrl` |
| `src/lib/cms/queries.ts` | Cached public reads, tag `cms` |
| `src/lib/cms/format.ts` | Date formatting for experience/certifications |
| `src/app/api/**` | Route handlers listed in §3 |
| `src/app/admin/**` | `login/`, `(panel)/layout.tsx` (admin guard), dashboard, `[entity]`, `media` |
| `src/components/admin/*` | `EntityEditor`, `EntityForm`, `FieldInput` (incl. image upload), `MediaLibrary`, `AdminNav`, `ui`, `api` |
| `src/app/(site)/layout.jsx` | Public chrome (Navbar/Footer) fed from the database |
| `src/app/components/Markdown.jsx` | Safe minimal markdown renderer |
| `supabase/migrations/*` | Schema, RLS, storage, seed |
| `tests/cms.test.ts`, `scripts/smoke-test.mjs` | Tests (§7) |
| `.env.example` | Env template |

### Moved (URLs unchanged)
`src/app/{page.jsx,about,projects,experience,certifications}` → `src/app/(site)/…`. The route group lets `/admin` have its own layout without the public Navbar/Footer.

### Modified (only where needed to read from the CMS)
| File | Change |
|---|---|
| `src/app/layout.js` | `generateMetadata()` from `site_settings` (title, description, favicon). Navbar/Footer moved to `(site)/layout.jsx`. |
| `(site)/page.jsx` | Async Server Component. Reads hero, tech stack, contact and section titles. **Fix:** v2 rendered a stale tech list before mount and swapped it after mount just to choose `darkSrc`. v3 renders both icons and switches with `dark:hidden` / `hidden dark:block`. |
| `(site)/about`, `projects`, `experience`, `certifications` | Async. Read from the CMS. |
| `components/Navbar.jsx` | `brandName` + `links` props. A single `links.map` replaces 2×5 hardcoded links. External links open in a new tab with `rel="noopener noreferrer"`. The mobile menu closes on click. |
| `components/Footer.jsx` | `socials` prop. **Fix:** `key` moved to the `<a>`, added `rel`/`aria-label`, correct `alt`. |
| `components/About.jsx` | `about` + `email` props, markdown bio |
| `components/ContactForm.jsx` | `contact` + `endpoint` props |
| `components/Cards.jsx` | Uses `image_url`/`github_url`/`live_url`. **Fix:** the GitHub button is hidden when there is no URL (v2 rendered a dead button for RedBus Clone). |
| `components/{Experience,Certification}Card.jsx` | Guard against a missing logo/link. `objectFit` prop → `style` (the prop is deprecated in Next 14). |
| `next.config.mjs` | `images.domains` (deprecated) → `remotePatterns` (S3 + Supabase Storage). `noindex` header on `/admin`. |
| `.gitignore` / `.env` | `.env` untracked and ignored. It was committed in v2. |
| `tsconfig.json` | Excludes `tests/` (Node runs those with type stripping) |
| `package.json` | Added `@supabase/supabase-js@2.117.2`, `@supabase/ssr@0.12.7`, `zod@4.6.5` (pinned). Scripts `test`, `test:smoke`. |

### Removed
`src/app/components/ParentComponent.jsx` (its project list now lives in the `projects` table).

---

## 7. Testing

### Unit tests: `npm test`
`tests/cms.test.ts` (Node's built-in test runner, no extra dependencies) covers: entity config consistency, URL safety (`javascript:`, `data:`, protocol-relative), required/optional handling, unknown-key stripping, partial updates, tags/dates/email validation, and date formatting.

### End-to-end smoke test: `npm run test:smoke`
Run against a live server: `npm run build && npm start`, then `BASE_URL=http://localhost:3000 npm run test:smoke`. Set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local` to include the admin flow. It cleans up everything it creates.

- **Public:** all 5 pages render; `/api/content` contains all migrated rows; the hero and brand from the database appear in the HTML.
- **Anonymous access:** `/admin` → redirect to login; admin API → `401`; bad login → `401`.
- **RLS (direct REST with the anon key):** insert/update/delete on content tables fail or change nothing; `admin_users` is unreadable.
- **Admin:** login sets the cookie; dashboard renders; every entity GET works; unknown entity → `404`; `javascript:` URL → `422`.
- **Lifecycle:** create a draft → hidden from anon REST and `/api/content` → publish → appears on `/projects` (proves revalidation) → reorder → delete → second delete `404`.
- **Singleton and section round-trips;** media upload → public URL → list → delete; `text/html` upload → `415`; logout → `401`.

### Results

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ pass |
| `npm test` (13 unit tests) | ✅ 13/13 pass |
| `next build` with **no** Supabase env | ✅ passes; public pages prerendered as static, `[cms] … failed` logged, empty states rendered |
| Migrations applied + `get_advisors` | ✅ all 4 applied 2026-10-01; security: no findings; performance: only "unused index" (INFO) on the new `sort_order` indexes, expected on a fresh DB |
| `npm run test:smoke` against the real project | ✅ 33/33 pass (public, anon, RLS, full admin flow); no test rows or files left behind |
| Fix found by the smoke test | `/api/content` was prerendered as static and ignored `revalidateTag` (Next 14 route handlers don't inherit `unstable_cache` tags) → now `dynamic = 'force-dynamic'`; reads stay tag-cached |

### Manual checklist (after migration)
- [ ] Every public page looks the same as v2 in light and dark mode (AWS/GitHub dark icons switch)
- [ ] Mobile menu links work and close the menu; Resume opens in a new tab
- [ ] Edit the hero headline in admin → home page updates on refresh
- [ ] Upload a project image → it renders on `/projects` (Supabase host allowed by `next/image`)
- [ ] Unpublish a certification → it disappears from `/certifications`
- [ ] Sign out → `/admin` redirects to login

---

## 8. Differences from PLAN.md

| Plan | Built | Why |
|---|---|---|
| Server Actions for writes | REST route handlers under `/api/admin` | Explicit endpoints that can be tested with curl and the smoke test. Same security (session + RLS) and revalidation. |
| One page per entity with dedicated forms | One generic `EntityEditor` driven by `entities.ts` | Much less code. Adding a field is a one-line change. |
| `react-hook-form`, `@dnd-kit`, `sonner`, md-editor | Plain React state, ▲/▼ buttons, inline notices, textarea | Fewer dependencies for a single-admin tool |
| Move `public/assets` into Storage with a script | Existing assets stay in `public/assets` and S3. New uploads go to Storage. | The existing URLs keep working. Migrating them is optional (re-upload via Media library and paste the URL). |
| `resume_url` in `site_settings` | The Resume link is a `nav_links` row | Avoids two places for the same link |
| Remove unused deps (`mongodb`, `mongoose`, `aws-sdk`, `axios`, `vanta`, `three`) | Not removed | "Only modify existing code if required". This is a safe follow-up. |

---

## 9. Remaining steps

1. ✅ Apply the 4 migrations (Supabase MCP `apply_migration`, in order).
2. ✅ Run MCP `get_advisors` (security + performance) and fix anything reported.
3. ✅ Create `.env.local` with the project URL and anon/publishable key (from MCP `get_project_url` / `get_publishable_keys`).
4. ✅ Disable sign-ups, create the admin user and insert the `admin_users` row (§4).
5. ✅ (automated part) `npm run build && npm start` → `npm run test:smoke` → manual checklist (§7).
6. Add the env vars on Vercel and deploy.

## 10. Rollback

The v2 code is unchanged in git history (`2d9fb5e`). To roll back, redeploy that commit. The Supabase tables can stay; v2 doesn't read them. To remove the database objects, drop the 11 content tables, `admin_users`, `is_admin()`, `set_updated_at()`, the four `portfolio:` storage policies and the `portfolio` bucket.
