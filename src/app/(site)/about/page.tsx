import React from 'react'
import About from '../../components/About'
import { getAbout, getSiteSettings } from '@/lib/cms/queries'

export const revalidate = 3600

const page = async () => {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()])

  return (
    <div className='bg-[#f1f5f9] dark:bg-[#1a1a2e]'>
        <div className='animate-fade animate-once animate-ease-in-out'>
            <About about={about} email={settings?.contact_email}/>
        </div>
    </div>
  )
}

export default page
