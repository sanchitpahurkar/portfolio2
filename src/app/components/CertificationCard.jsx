import React from 'react'
import CmsImage from './CmsImage'
import { logoTweak } from './logoTweaks'

const CertificationCard = ({ logo, courseName, issuer, date, certificateLink }) => {
  return (
    <li className='hover-row flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-3 py-[18px]'>
      {logo && (
        <CmsImage src={logo} alt='' width={96} height={96} className={`h-12 w-12 flex-none rounded-md object-contain ${logoTweak(logo).img ?? ''}`} />
      )}
      <div className='min-w-0 flex-[1_1_240px]'>
        <h3 className='text-[19px] font-semibold leading-[1.35]'>{courseName}</h3>
        <p className='mt-0.5 text-[15px] text-mut'>{[issuer, date].filter(Boolean).join(', ')}</p>
      </div>
      {certificateLink && (
        <a href={certificateLink} target='_blank' rel='noopener noreferrer' aria-label={`View certificate: ${courseName}`} className='underlink on'>
          View
        </a>
      )}
    </li>
  )
}

export default CertificationCard
