import { notFound } from 'next/navigation'
import { getEntity } from '@/lib/cms/entities'
import { EntityEditor } from '@/components/admin/EntityEditor'

export default function EntityPage({ params }: { params: { entity: string } }) {
  const entity = getEntity(params.entity)
  if (!entity) notFound()

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">{entity.label}</h1>
      <p className="mb-6 text-sm text-gray-500">{entity.description}</p>
      <EntityEditor entityKey={entity.key} />
    </div>
  )
}
