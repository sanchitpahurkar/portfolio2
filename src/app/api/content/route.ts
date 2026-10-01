import { NextResponse } from 'next/server'
import {
  getSiteSettings, getHero, getAbout, getContactSection, getPageSections,
  getNavLinks, getSocialLinks, getTechStack, getProjects, getExperiences, getCertifications,
} from '@/lib/cms/queries'

// Static route handlers don't inherit the 'cms' tag from unstable_cache in Next 14, so a prerendered
// response would ignore revalidateTag. Render per request; the reads below are still tag-cached.
export const dynamic = 'force-dynamic'

// GET /api/content -> all published site content (read-only, cached; handy for headless use and smoke tests)
export async function GET() {
  const [settings, hero, about, contact, sections, navigation, socials, techStack, projects, experience, certifications] =
    await Promise.all([
      getSiteSettings(), getHero(), getAbout(), getContactSection(), getPageSections(),
      getNavLinks(), getSocialLinks(), getTechStack(), getProjects(), getExperiences(), getCertifications(),
    ])
  return NextResponse.json({
    settings, hero, about, contact, sections, navigation, socials, techStack, projects, experience, certifications,
  })
}
