'use client'

import { useState } from 'react'
import CmsImage from './CmsImage'
import ProjectLinks from './ProjectLinks'

// Home page teaser: one project is open, the others wait as dimmed strips.
export default function ProjectPanels({ projects }) {
  const [open, setOpen] = useState(Math.min(1, projects.length - 1))

  return (
    <div className="panels reveal">
      {projects.map((project, i) => (
        <article key={project.id} className={`panel ${open === i ? 'on' : ''}`} onMouseEnter={() => setOpen(i)}>
          {project.image_url && (
            <CmsImage
              src={project.image_url}
              alt={`${project.title} screenshot`}
              width={1120}
              height={630}
              sizes="(max-width: 820px) 100vw, 900px"
              className="absolute left-0 top-0 h-[calc(100%-132px)] w-full object-cover object-top"
            />
          )}
          <button
            type="button"
            onClick={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            className="panel-tab display absolute bottom-5 left-3 min-h-11 min-w-11 whitespace-nowrap p-1.5 text-left text-[32px] !leading-none"
          >
            {project.title}
          </button>
          <div className="panel-body absolute bottom-0 left-0 flex h-[132px] w-[min(760px,calc(100vw-40px))] items-center justify-between gap-6 px-6 py-5">
            <div className="min-w-0">
              <h3 className="display mb-2 text-[28px] desk:text-[36px]">{project.title}</h3>
              <p className="line-clamp-3 max-w-[440px] text-[15px] leading-[1.4] text-[#b4b8c0]">{project.description}</p>
            </div>
            <ProjectLinks project={project} className="flex-none gap-5" />
          </div>
        </article>
      ))}
    </div>
  )
}
