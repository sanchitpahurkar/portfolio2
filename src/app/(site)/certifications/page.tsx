import React from 'react'
import CertificationCard from '../../components/CertificationCard'
import FeaturedCertification from '../../components/FeaturedCertification'
import KineticSection from '../../components/KineticSection'
import SplitHeading from '../../components/SplitHeading'
import { getCertifications, getPageSections, sectionTitle } from '@/lib/cms/queries'
import { formatSingleDate } from '@/lib/cms/format'

export const revalidate = 3600

const cardProps = (c: any) => ({
  logo: c.logo_url,
  courseName: c.name,
  issuer: c.issuer,
  date: formatSingleDate(c.issued_on, c.date_label),
  certificateLink: c.credential_url,
})

// Newest year first; the CMS order is kept inside a year. Entries without any date go last.
function groupByYear(certificates: any[]) {
  const years = new Map<string, any[]>()
  for (const c of certificates) {
    const year = c.issued_on?.slice(0, 4) ?? c.date_label?.match(/\b\d{4}\b/)?.[0] ?? ''
    years.set(year, [...(years.get(year) ?? []), c])
  }
  return Array.from(years).sort(([a], [b]) => b.localeCompare(a))
}

const page = async () => {
  const [certificates, sections] = await Promise.all([getCertifications(), getPageSections()])
  const [featured, ...rest] = certificates

  return (
    <>
      <KineticSection className='shell pb-16 pt-[72px]'>
        <SplitHeading lines={[sectionTitle(sections, 'certifications', 'Certifications')]} className='title-page' />
      </KineticSection>
      {featured && <FeaturedCertification {...cardProps(featured)} />}
      <section aria-label='All certifications' className='shell pb-36 pt-6'>
        {groupByYear(rest).map(([year, items]) => (
          <div key={year} className='reveal grid gap-x-8 gap-y-4 pt-10 desk:grid-cols-[280px_minmax(0,1fr)]'>
            <h2 className='display self-start text-[80px] text-mut desk:sticky desk:top-[100px]'>{year || 'More'}</h2>
            <ul className='border-t border-line'>
              {items.map((c) => <CertificationCard key={c.id} {...cardProps(c)} />)}
            </ul>
          </div>
        ))}
      </section>
    </>
  )
}

export default page
