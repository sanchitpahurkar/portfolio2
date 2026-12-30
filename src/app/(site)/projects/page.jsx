import React from 'react'
import Cards from '../../components/Cards'
import KineticSection from '../../components/KineticSection'
import SplitHeading from '../../components/SplitHeading'
import { getPageSections, getProjects, sectionTitle } from '@/lib/cms/queries'

export const revalidate = 3600

const Page = async () => {
  const [projects, sections] = await Promise.all([getProjects(), getPageSections()])

  return (
    <>
      <KineticSection className='shell pb-16 pt-[72px]'>
        <SplitHeading lines={[sectionTitle(sections, 'projects', 'Projects')]} className='title-page' />
      </KineticSection>
      <Cards projects={projects} />
    </>
  )
}

export default Page
