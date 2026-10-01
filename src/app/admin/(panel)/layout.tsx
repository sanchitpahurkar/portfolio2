import { redirect } from 'next/navigation'
import { checkAdmin } from '@/lib/auth'
import { AdminNav } from '@/components/admin/AdminNav'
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
    <div className="flex min-h-screen flex-col md:flex-row">
      <AdminNav email={admin.email} />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  )
}
