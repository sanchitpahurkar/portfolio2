import React from 'react'
import CmsImage from './CmsImage'

// Round portrait with a soft light that <KineticSection> moves with the pointer.
const Portrait = ({ src, className = '', sizes }) => (
  <div className={`aspect-square overflow-hidden rounded-full bg-black disc-open disc-blend ${className}`}>
    <CmsImage src={src || '/assets/me.png'} alt='Portrait of Sanchit' width={640} height={640} sizes={sizes} priority className='h-full w-full object-cover brightness-125' />
    <div
      data-light
      aria-hidden='true'
      className='absolute inset-0'
      style={{ background: 'radial-gradient(circle at var(--lx, 62%) var(--ly, 46%), rgba(0,0,0,0) 22%, rgba(0,0,0,.72) 62%)' }}
    />
  </div>
)

export default Portrait
