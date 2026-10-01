import 'server-only'
import { unstable_cache } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'

// Public, cached reads. Every admin write calls revalidateTag(CMS_TAG) so edits show up immediately;
// the hourly revalidate is only a safety net. Failures are logged and turned into empty values
// so a database outage degrades the page instead of breaking the build.
export const CMS_TAG = 'cms'

function cached<T>(name: string, fallback: T, query: () => Promise<T>) {
  // Errors are thrown inside the cache wrapper so a failed read is never cached.
  const read = unstable_cache(query, ['cms', name], { tags: [CMS_TAG], revalidate: 3600 })
  return async (): Promise<T> => {
    try {
      return await read()
    } catch (error) {
      console.error(`[cms] ${name} failed:`, (error as Error).message)
      return fallback
    }
  }
}

async function single(table: string) {
  const supabase = createPublicClient()
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase.from(table).select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  return data
}

async function list(table: string) {
  const supabase = createPublicClient()
  if (!supabase) throw new Error('Supabase is not configured')
  // RLS already hides drafts from anon; the filter keeps that explicit.
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export const getSiteSettings = cached('site_settings', null, () => single('site_settings'))
export const getHero = cached('hero', null, () => single('hero'))
export const getAbout = cached('about', null, () => single('about'))
export const getContactSection = cached('contact_section', null, () => single('contact_section'))

export const getNavLinks = cached('nav_links', [], () => list('nav_links'))
export const getSocialLinks = cached('social_links', [], () => list('social_links'))
export const getTechStack = cached('tech_stack', [], () => list('tech_stack'))
export const getProjects = cached('projects', [], () => list('projects'))
export const getExperiences = cached('experiences', [], () => list('experiences'))
export const getCertifications = cached('certifications', [], () => list('certifications'))

export const getPageSections = cached('page_sections', {} as Record<string, any>, async () => {
  const supabase = createPublicClient()
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase.from('page_sections').select('*')
  if (error) throw error
  return Object.fromEntries((data ?? []).map((row) => [row.key, row]))
})

/** Title for a section, falling back to the v2 default when the row is missing. */
export function sectionTitle(sections: Record<string, any>, key: string, fallback: string) {
  return sections?.[key]?.title ?? fallback
}

export function sectionVisible(sections: Record<string, any>, key: string) {
  return sections?.[key]?.is_visible ?? true
}
