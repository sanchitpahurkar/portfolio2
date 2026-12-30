'use client'

import { useRef } from 'react'
import CmsImage from './CmsImage'

// The first certification in the CMS order, with a badge that tilts toward the pointer.
export default function FeaturedCertification({ logo, courseName, issuer, date, certificateLink }) {
  const badge = useRef(null)

  function tilt(e) {
    if (!badge.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    badge.current.style.transform = `rotateY(${(x - 0.2) * 30}deg) rotateX(${(0.5 - y) * 24}deg)`
  }

  return (
    <section
      aria-label={courseName}
      onPointerMove={tilt}
      onPointerLeave={() => { if (badge.current) badge.current.style.transform = '' }}
      className="shell pb-10"
    >
      <div className="fade-in flex flex-wrap items-center gap-x-16 gap-y-8 rounded-lg bg-sur p-[clamp(24px,4vw,56px)] [perspective:900px]">
        {logo && (
          <div ref={badge} className="badge-tilt flex-none">
            <CmsImage src={logo} alt="" width={460} height={460} priority className="h-[230px] w-[230px] object-contain" />
          </div>
        )}
        <div className="flex-[1_1_320px]">
          <h2 className="display text-[36px] desk:text-[76px]">{courseName}</h2>
          <p className="mb-7 mt-4 text-[19px] text-mut">{[issuer, date].filter(Boolean).join(', ')}</p>
          {certificateLink && (
            <a href={certificateLink} target="_blank" rel="noopener noreferrer" className="pill">View certificate</a>
          )}
        </div>
      </div>
    </section>
  )
}
