'use client'

import CmsImage from './CmsImage'
import { logoTweak } from './logoTweaks'

const Icon = ({ src, className = '' }) => (
  <CmsImage src={src} alt="" width={168} height={128} className={`h-16 ${logoTweak(src).img ?? 'w-16 object-contain'} ${className}`} />
)

export default function TechStack({ items }) {
  // Blank cells complete the last row at 3, 4 and 6 columns, so the grid background never shows as a slab.
  const missing = (columns) => (columns - (items.length % columns)) % columns
  const [at3, at4, at6] = [3, 4, 6].map(missing)

  function moveLight(e) {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--tx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--ty', `${e.clientY - r.top}px`)
  }

  return (
    <ul onPointerMove={moveLight} className="tech-grid reveal grid grid-cols-3 gap-px p-px desk:grid-cols-4 grid6:grid-cols-6">
      {items.map((tech) => (
        <li key={tech.id} className="tech-cell flex min-h-[184px] flex-col items-center justify-center gap-[18px] bg-bg text-center">
          <Icon src={tech.icon_url} className={tech.icon_dark_url ? 'dark:hidden' : ''} />
          {tech.icon_dark_url && <Icon src={tech.icon_dark_url} className="hidden dark:block" />}
          {tech.name}
        </li>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <li
          key={i}
          aria-hidden="true"
          className={`bg-bg ${i < at3 ? 'block' : 'hidden'} ${i < at4 ? 'desk:block' : 'desk:hidden'} ${i < at6 ? 'grid6:block' : 'grid6:hidden'}`}
        />
      ))}
    </ul>
  )
}
