import React from 'react'
import CmsImage from './CmsImage'
import { logoTweak } from './logoTweaks'

const ExperienceCard = ({ logo, jobrole, company, date, certificateLink, active, onPick }) => {
  const tweak = logoTweak(logo)

  return (
    <li onMouseEnter={onPick} className={`hover-row border-t border-line ${active ? 'on' : ''}`}>
      <div className='grid grid-cols-[56px_1fr] items-center gap-x-8 gap-y-3 px-4 py-9 desk:grid-cols-[88px_minmax(0,1fr)_300px]'>
        <div className={`aspect-square w-full overflow-hidden rounded-lg ${logo ? tweak.tile ?? 'bg-white' : 'bg-line'}`}>
          {logo && <CmsImage src={logo} alt='' width={176} height={176} className={`h-full w-full object-contain ${tweak.img ?? ''}`} />}
        </div>
        <div>
          <h2 className='display text-[36px] desk:text-[60px]'>{jobrole}</h2>
          {company && <p className='wide mt-2.5 text-[21px]'>{company}</p>}
        </div>
        <div className='col-start-2 flex flex-col items-start desk:col-start-auto'>
          <span className='font-mono text-sm text-mut'>{date}</span>
          {certificateLink && (
            <a href={certificateLink} target='_blank' rel='noopener noreferrer' className='underlink on'>View certificate</a>
          )}
        </div>
      </div>
    </li>
  )
}

export default ExperienceCard
