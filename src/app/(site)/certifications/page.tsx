import React from 'react'
import CertificationCard from '../../components/CertificationCard'
import { getCertifications, getPageSections, sectionTitle } from '@/lib/cms/queries'
import { formatSingleDate } from '@/lib/cms/format'

export const revalidate = 3600

const page = async () => {
  const [certificates, sections] = await Promise.all([getCertifications(), getPageSections()])

  return (
    <div className='dark:bg-[#1a1a2e] bg-[#f1f5f9]'>
        <div>
            <div className='flex flex-col justify-center items-center py-10 gap-y-1'>
              <h1 className='text-4xl font-bold text-gray-800 text-center dark:text-gray-200'>{sectionTitle(sections, 'certifications', 'Certifications')}</h1>
              <div className='w-32 h-1 rounded-full bg-gray-800 dark:bg-white'></div>
            </div>
        </div>
        <div className='flex flex-col items-center gap-y-6 pb-6 animate-fade animate-once animate-ease-in-out'>
          {certificates.map((certificate) => (
            <CertificationCard
              key={certificate.id}
              logo={certificate.logo_url}
              courseName={certificate.name}
              date={formatSingleDate(certificate.issued_on, certificate.date_label)}
              certificateLink={certificate.credential_url}
            />
          ))}
        </div>
    </div>
  )
}
export default page;
