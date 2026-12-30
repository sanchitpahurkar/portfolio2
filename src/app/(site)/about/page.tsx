import React from 'react'
import About from '../../components/About'
import { findResume } from '@/lib/cms/format'
import { getAbout, getNavLinks, getSiteSettings } from '@/lib/cms/queries'

export const revalidate = 3600

const page = async () => {
  const [about, links, settings] = await Promise.all([getAbout(), getNavLinks(), getSiteSettings()])

  return <About about={about} email={settings?.contact_email} resume={findResume(links)} />
}

export default page
