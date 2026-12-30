import Link from 'next/link'
import { ADMIN_ENTITIES } from '@/lib/cms/entities'
import { getAdminCounts } from '@/lib/cms/counts'
import { headlineLines } from '@/lib/cms/format'
import { getAbout, getHero, getProjects } from '@/lib/cms/queries'
import { PageHeader } from '@/components/admin/ui'

const MAX_ISSUES = 4

function missingParts(project: any) {
  return [
    !project.image_url && 'image',
    !project.github_url && 'GitHub link',
    !project.live_url && 'live link',
  ].filter(Boolean).join(' or ')
}

export default async function AdminDashboard() {
  // The public queries only return published content, which is what "your site" shows.
  const [counts, hero, about, projects] = await Promise.all([getAdminCounts(), getHero(), getAbout(), getProjects()])
  const issues = projects.map((p) => ({ id: p.id, title: p.title, missing: missingParts(p) })).filter((i) => i.missing)
  const lines = headlineLines(hero?.headline)
  const scale = Math.min(1, 6 / Math.max(1, ...lines.map((l) => l.length)))
  const tiles = [
    ...ADMIN_ENTITIES,
    { key: 'media', label: 'Media library', description: 'Upload, browse and delete images and PDFs.' },
  ]

  return (
    <>
      <PageHeader title="Dashboard" blurb="Every change is saved to Supabase and published to the live site immediately.">
        <Link href="/admin/projects?edit=new" className="pill pill-sm">Add project</Link>
      </PageHeader>

      <div className="ad-up">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-4">
          <Link href="/admin/hero" aria-label="Edit hero" className="relative isolate block min-h-[332px] overflow-hidden rounded-[10px] bg-black text-white [container-type:inline-size]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={about?.profile_image_url || '/assets/me.png'} alt="" className="absolute right-0 top-0 aspect-square h-full max-w-none object-cover brightness-[1.2]" />
            <span className="display absolute left-7 right-5 top-7 !leading-[.82] mix-blend-difference" style={{ fontSize: `${19 * scale}cqw` }}>
              {lines.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)}
            </span>
            <span className="wide absolute bottom-6 left-7 text-xl">{[hero?.intro_prefix, hero?.highlight_name].filter(Boolean).join(' ')}</span>
          </Link>

          <section aria-labelledby="todo" className="rounded-[10px] bg-sur px-6 pb-3 pt-6">
            <h2 id="todo" className="wide mb-2.5 text-xl">Missing from your site</h2>
            {issues.length === 0 && <p className="border-t border-line pt-4 text-mut">Nothing. Every published project has an image and both links.</p>}
            <ul>
              {issues.slice(0, MAX_ISSUES).map((issue) => (
                <li key={issue.id} className="flex min-h-[60px] items-center justify-between gap-4 border-t border-line">
                  <span><strong className="font-semibold">{issue.title}</strong> <span className="text-mut">has no {issue.missing}</span></span>
                  <Link href={`/admin/projects?edit=${issue.id}`} aria-label={`Fix ${issue.title}`} className="pill pill-sm pill-o">Fix</Link>
                </li>
              ))}
            </ul>
            {issues.length > MAX_ISSUES && <p className="border-t border-line py-3 text-sm text-mut">And {issues.length - MAX_ISSUES} more in Projects.</p>}
          </section>
        </div>

        <h2 className="wide mb-3.5 mt-11 text-xl">Everything you can edit</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-px border-t border-line">
          {tiles.map((tile) => (
            <Link key={tile.key} href={`/admin/${tile.key}`} className="ad-tile flex min-h-28 flex-col gap-1 border-b border-line px-3 py-[18px]">
              <span className="flex w-full items-center justify-between">
                <span className="text-[17px] font-semibold">{tile.label}</span>
                <span className="flex items-center gap-2.5 font-mono text-[13px]">
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5" /></svg>
                  {counts[tile.key]}
                </span>
              </span>
              <span className="text-sm text-mut">{tile.description}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
