import { MediaLibrary } from '@/components/admin/MediaLibrary'

export default function MediaPage() {
  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Media library</h1>
      <p className="mb-6 text-sm text-gray-500">Files in the Supabase Storage bucket <code>portfolio</code>. Copy a URL to use it anywhere, or upload directly from an image field.</p>
      <MediaLibrary />
    </div>
  )
}
