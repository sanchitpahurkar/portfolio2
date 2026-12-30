import { notFound } from 'next/navigation'
import { getEntity } from '@/lib/cms/entities'
import { getAbout, getSiteSettings } from '@/lib/cms/queries'
import { EntityEditor } from '@/components/admin/EntityEditor'

type Props = { params: { entity: string }; searchParams: { edit?: string } }

// ?edit=<row id> or ?edit=new opens the editor straight away.
export default async function EntityPage({ params, searchParams }: Props) {
  const entity = getEntity(params.entity)
  if (!entity) notFound()
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()])

  return (
    <EntityEditor
      key={`${entity.key}-${searchParams.edit ?? ''}`}
      entityKey={entity.key}
      initialEdit={searchParams.edit}
      portrait={about?.profile_image_url || '/assets/me.png'}
      email={settings?.contact_email}
    />
  )
}
