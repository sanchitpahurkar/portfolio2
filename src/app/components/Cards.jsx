'use client'

import React, { useState } from 'react'
import CmsImage from './CmsImage'
import ProjectLinks from './ProjectLinks'

// Project list. The picked row opens, and the stage beside it wipes to its screenshot.
const Cards = ({ projects }) => {
  const [{ open, previous }, setPick] = useState({ open: Math.min(1, (projects?.length ?? 0) - 1), previous: -1 })

  if (!projects?.length) {
    return <p className='shell pb-32 text-mut'>No projects available.</p>
  }

  const pick = (i) => setPick((p) => (p.open === i ? p : { open: i, previous: p.open }))

  return (
    <section aria-label='Project list' className='shell flex items-start gap-[72px] pb-32'>
      <ul className='min-w-0 flex-1 border-b border-line'>
        {projects.map((project, i) => (
          <li key={project.id} className={`border-t border-line ${open === i ? 'on' : ''}`} onMouseEnter={() => pick(i)}>
            <button type='button' onClick={() => pick(i)} onFocus={() => pick(i)} aria-expanded={open === i} className='display block w-full py-[18px] text-left'>
              <span className='proj-name block text-[34px] leading-[.95] desk:text-[46px]'>{project.title}</span>
            </button>
            <div className='proj-more'>
              <div>
                <div className='pb-[22px] pl-3'>
                  {project.image_url && (
                    <CmsImage
                      src={project.image_url}
                      alt={`${project.title} screenshot`}
                      width={780}
                      height={439}
                      className='mb-4 mt-1 w-full rounded-md desk:hidden'
                    />
                  )}
                  <p className='max-w-[480px] text-pretty text-mut'>{project.description}</p>
                  <ProjectLinks project={project} className='mt-2 gap-6' />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className='sticky top-[108px] hidden aspect-video flex-[0_0_54%] overflow-hidden rounded-lg bg-[#0b0c0e] desk:block'>
        {projects.map((project, i) => (
          <div key={project.id} aria-hidden={open !== i} className={`shot bg-[#111215] text-[#f2f3f5] ${open === i ? 'on' : previous === i ? 'prev' : ''}`}>
            {project.image_url ? (
              <CmsImage src={project.image_url} alt={`${project.title} screenshot`} width={1120} height={630} sizes='54vw' className='h-full w-full object-cover' />
            ) : (
              <div className='display absolute inset-0 flex items-end p-10 text-[96px] !leading-[.84]'>{project.title}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Cards
