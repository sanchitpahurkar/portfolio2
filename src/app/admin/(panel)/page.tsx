import Link from 'next/link'
import { ENTITIES } from '@/lib/cms/entities'
import { checkAdmin } from '@/lib/auth'

export default async function AdminDashboard() {
  const admin = await checkAdmin()
  const counts: Record<string, number | null> = {}
  if (admin.ok) {
    await Promise.all(
      ENTITIES.filter((e) => e.kind === 'collection').map(async (e) => {
        const { count } = await admin.supabase.from(e.table).select('*', { count: 'exact', head: true })
        counts[e.key] = count
      })
    )
  }

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Dashboard</h1>
      <p className="mb-6 text-sm text-gray-500">Every change is saved to Supabase and published to the live site immediately.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[...ENTITIES, { key: 'media', label: 'Media library', description: 'Upload, browse and delete images and PDFs.', kind: 'media' }].map((e) => (
          <Link
            key={e.key}
            href={`/admin/${e.key}`}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-[#1a1a2e] dark:border-gray-700 dark:bg-gray-900 dark:hover:border-[#00d4ff]"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-semibold">{e.label}</h2>
              {counts[e.key] != null && <span className="text-xs text-gray-500">{counts[e.key]} items</span>}
            </div>
            <p className="mt-1 text-sm text-gray-500">{e.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
