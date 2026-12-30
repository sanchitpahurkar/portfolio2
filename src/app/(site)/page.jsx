import Link from 'next/link';
import ContactForm from '../components/ContactForm';
import KineticSection from '../components/KineticSection';
import Portrait from '../components/Portrait';
import ProjectPanels from '../components/ProjectPanels';
import SplitHeading from '../components/SplitHeading';
import TechStack from '../components/TechStack';
import { findResume, firstSentence, headlineLines, numberWord } from '@/lib/cms/format';
import {
  getAbout, getContactSection, getExperiences, getHero, getNavLinks, getPageSections, getProjects, getSiteSettings, getTechStack,
  sectionTitle, sectionVisible,
} from '@/lib/cms/queries';

export const revalidate = 3600;

const heading = 'display text-[64px] desk:text-[104px]';

// The bio's opening sentence, with the current job picked out when it is mentioned.
function Blurb({ text, job }) {
  const at = job?.role ? text.indexOf(job.role) : -1;
  if (at === -1) return text;
  const full = `${job.role} at ${job.company}`;
  const end = at + (text.startsWith(full, at) ? full : job.role).length;
  return <>{text.slice(0, at)}<span className='text-fg'>{text.slice(at, end)}</span>{text.slice(end)}</>;
}

export default async function Home() {
  const [hero, about, links, projects, experience, techStack, contact, sections, settings] = await Promise.all([
    getHero(), getAbout(), getNavLinks(), getProjects(), getExperiences(), getTechStack(), getContactSection(), getPageSections(), getSiteSettings(),
  ]);
  const roleTags = hero?.role_tags ?? [];
  const resume = findResume(links);
  const intro = [hero?.intro_prefix, hero?.highlight_name].filter(Boolean).join(' ');

  return (
    <>
      <KineticSection className='shell relative isolate flex min-h-[700px] flex-col justify-end gap-[52px] bg-bg pb-14 desk:min-h-[824px]'>
        <Portrait
          src={about?.profile_image_url}
          sizes='(max-width: 820px) 92vw, 620px'
          className='absolute -right-[22vw] top-0 w-[92vw] desk:right-[4.5vw] desk:w-[min(43vw,620px)]'
        />
        <SplitHeading lines={headlineLines(hero?.headline ?? 'Hello world!')} className='title-hero text-white mix-blend-difference' />
        <div className='fade-in flex flex-wrap items-end justify-between gap-x-16 gap-y-7'>
          <div>
            {intro && <p className='wide text-[clamp(28px,2.9vw,42px)] leading-[1.15]'>{intro}</p>}
            {roleTags.length > 0 && <p className='mt-2 text-xl text-mut'>{roleTags.join(', ')}</p>}
          </div>
          <p className='max-w-[430px] flex-[1_1_300px] text-pretty text-mut'>
            <Blurb text={firstSentence(about?.bio_markdown)} job={experience.find((e) => !e.end_date)} />
          </p>
          <div className='flex flex-wrap gap-3'>
            <Link className='pill' href='/projects'>
              See projects
              <svg width='18' height='18' viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'><path d='M2 9h13M10 4l5 5-5 5' /></svg>
            </Link>
            {resume && <a className='pill pill-o' href={resume} target='_blank' rel='noopener noreferrer'>Resume</a>}
          </div>
        </div>
      </KineticSection>

      {sectionVisible(sections, 'projects') && projects.length > 0 && (
        <section aria-labelledby='work' className='shell pt-28'>
          <div className='reveal mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4'>
            <h2 id='work' className={heading}>{sectionTitle(sections, 'projects', 'Projects')}</h2>
            <Link className='underlink on' href='/projects'>
              {projects.length === 1 ? 'See the project' : `All ${numberWord(projects.length)} projects`}
            </Link>
          </div>
          <ProjectPanels projects={projects.slice(0, 4)} />
        </section>
      )}

      {sectionVisible(sections, 'tech_stack') && techStack.length > 0 && (
        <section aria-labelledby='stack' className='shell pt-36'>
          <h2 id='stack' className={`${heading} reveal mb-10`}>{sectionTitle(sections, 'tech_stack', 'Tech Stack')}</h2>
          <TechStack items={techStack} />
        </section>
      )}

      <ContactForm contact={contact} endpoint={settings?.formspree_endpoint} />
    </>
  );
}
