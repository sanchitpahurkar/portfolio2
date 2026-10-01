import React from 'react'

const Footer = ({ socials = [] }) => {

  return (
    <div>
        <footer className="bg-[#1a1a2e] text-white flex flex-row items-center justify-center py-3 bottom-0">
            <div className=" flex flex-row gap-x-3 py-4">
                {socials.map((social) => (
                <a key={social.id} href={social.href} target='_blank' rel='noopener noreferrer' aria-label={social.platform}>
                    <img
                        src={social.icon_url}
                        className="h-8 w-8 sm:h-8 sm:w-8 md:h-8 md:w-8 hover:animate-pulse hover:animate-once hover:animate-duration-[1000ms] rounded-full"
                        alt={social.platform}
                    />
                </a>
                ))}
            </div>   
        </footer>
    </div>
  )
}

export default Footer
