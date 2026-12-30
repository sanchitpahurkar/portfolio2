import React from 'react'
import CopyEmail from './CopyEmail'

const Footer = ({ socials = [], email }) => {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-7">
        {email && <CopyEmail email={email} className="underlink" />}
        <div className="flex flex-wrap gap-x-8">
          {socials.map((social) => (
            <a key={social.id} href={social.href} target='_blank' rel='noopener noreferrer' className="underlink">
              {social.platform}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default Footer
