import React from 'react'

const ProjectLinks = ({ project, className = '' }) => {
  const links = [['GitHub', project.github_url], ['Live', project.live_url]].filter(([, href]) => href)
  if (!links.length) return null

  return (
    <div className={`flex ${className}`}>
      {links.map(([label, href]) => (
        <a key={label} href={href} target='_blank' rel='noopener noreferrer' aria-label={`${label}: ${project.title}`} className='underlink on'>
          {label}
        </a>
      ))}
    </div>
  )
}

export default ProjectLinks
