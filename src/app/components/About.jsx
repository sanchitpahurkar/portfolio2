import React from 'react'
import CopyEmail from './CopyEmail';
import KineticSection from './KineticSection';
import Markdown from './Markdown';
import Portrait from './Portrait';
import SplitHeading from './SplitHeading';

const About = ({ about, email, resume }) => {
  return (
    <KineticSection className="shell grid grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] items-center gap-x-[88px] gap-y-14 pb-[136px] pt-14">
      <Portrait src={about?.profile_image_url} sizes="(max-width: 820px) 100vw, 640px" className="relative isolate w-full max-w-[640px]" />
      <div>
        <SplitHeading lines={[about?.heading ?? 'About Me']} className="title-about" />
        <div className="fade-in mt-10 text-pretty text-[clamp(20px,1.8vw,25px)] leading-normal text-mut [&_strong]:font-semibold [&_strong]:text-fg">
          <Markdown text={about?.bio_markdown} />
        </div>
        <div className="fade-in mt-10 flex flex-wrap gap-3">
          {about?.show_email && email && <CopyEmail email={email} className="pill min-w-[292px]" />}
          {resume && <a href={resume} target="_blank" rel="noopener noreferrer" className="pill pill-o">Resume</a>}
        </div>
      </div>
    </KineticSection>
  )
}

export default About
