import React from 'react'
import Cards from '../../components/Cards'
import { getPageSections, getProjects, sectionTitle } from '@/lib/cms/queries'

export const revalidate = 3600

const Page = async () => {
  const [projects, sections] = await Promise.all([getProjects(), getPageSections()])

  return (
    <div className='bg-[#f1f5f9] dark:bg-[#1a1a2e]'>
      <div className=''>
          <div className='flex flex-col justify-center items-center py-10 gap-y-1'>
            <h1 className='text-4xl font-bold text-gray-800 text-center dark:text-gray-200'>{sectionTitle(sections, 'projects', 'Projects')}</h1>
            <div className='w-28 h-1 rounded-full bg-gray-800 dark:bg-gray-200'></div>
          </div>

          <Cards projects={projects}/>
      </div>
    </div>
  )
}

export default Page
