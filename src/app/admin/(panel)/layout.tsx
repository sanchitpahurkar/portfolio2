import { redirect } from 'next/navigation'
import { checkAdmin } from '@/lib/auth'
import { getAdminCounts } from '@/lib/cms/counts'
import { AdminNav } from '@/components/admin/AdminNav'
import { AdminShell } from '@/components/admin/AdminShell'
import { Notice } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await checkAdmin()
  if (!admin.ok && admin.status === 401) redirect('/admin/login')
  if (!admin.ok) {
    return (
      <main className="mx-auto max-w-md p-8">
        <Notice kind="error">
          {admin.status === 403 ? 'This account is not an admin.' : admin.error}{' '}
          <a href="/admin/login" className="underline">Back to sign in</a>
        </Notice>
      </main>
    )
  }

  return (
    <AdminShell>
      <div className="flex min-h-screen flex-col items-stretch panel:flex-row">
        <AdminNav email={admin.email} counts={await getAdminCounts()} />
        <main className="min-w-0 flex-1 border-line px-4 pb-24 pt-6 panel:border-l panel:px-10 panel:pb-[72px] panel:pt-9">{children}</main>
      </div>
    </AdminShell>
  )
}
