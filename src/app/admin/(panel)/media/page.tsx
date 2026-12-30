import { MediaLibrary } from '@/components/admin/MediaLibrary'
import { PageHeader } from '@/components/admin/ui'

export default function MediaPage() {
  return (
    <>
      <PageHeader title="Media library" blurb="Upload once, then copy a URL to use the file anywhere." />
      <MediaLibrary />
    </>
  )
}
