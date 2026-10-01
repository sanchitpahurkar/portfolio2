import React from 'react'
import ExperienceCard from '../../components/ExperienceCard'
import { getExperiences, getPageSections, sectionTitle } from '@/lib/cms/queries'
import { formatDateRange } from '@/lib/cms/format'

export const revalidate = 3600

const page = async () => {
    const [experience, sections] = await Promise.all([getExperiences(), getPageSections()])

  return (
    <div className='dark:bg-[#1a1a2e] bg-[#f1f5f9] min-h-screen'>
        <div>
            <div className='flex flex-col justify-center items-center py-10 gap-y-1'>
                <h1 className='text-4xl font-bold text-gray-800 text-center dark:text-gray-200'>{sectionTitle(sections, 'experience', 'Experience')}</h1>
                <div className='w-32 h-1 rounded-full bg-gray-800 dark:bg-white'></div>
            </div>
        </div>

        <div className='flex flex-col items-center gap-y-6 pb-6 animate-fade animate-once animate-ease-in-out'>
            {experience.map((exp) => (
                <ExperienceCard
                    key={exp.id}
                    logo={exp.logo_url}
                    jobrole={exp.role}
                    date={formatDateRange(exp.start_date, exp.end_date, exp.date_label)}
                />
            ))}
        </div>
            
    </div>
  )
}

export default page
