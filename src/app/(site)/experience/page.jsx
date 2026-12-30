import React from 'react'
import ExperienceList from '../../components/ExperienceList'
import KineticSection from '../../components/KineticSection'
import SplitHeading from '../../components/SplitHeading'
import { getExperiences, getPageSections, sectionTitle } from '@/lib/cms/queries'
import { buildTimeline, formatDateRange } from '@/lib/cms/format'

export const revalidate = 3600

const page = async () => {
  const [experience, sections] = await Promise.all([getExperiences(), getPageSections()])
  const items = experience.map((exp) => ({
    id: exp.id,
    logo: exp.logo_url,
    jobrole: exp.role,
    company: exp.company,
    date: formatDateRange(exp.start_date, exp.end_date, exp.date_label),
    certificateLink: exp.link_url,
  }))

  return (
    <>
      <KineticSection className='shell py-[72px]'>
        <SplitHeading lines={[sectionTitle(sections, 'experience', 'Experience')]} className='title-page' />
      </KineticSection>
      <ExperienceList items={items} timeline={buildTimeline(experience)} />
    </>
  )
}

export default page
