import ContactForm from '../components/ContactForm';
import {
  getContactSection, getHero, getPageSections, getSiteSettings, getTechStack,
  sectionTitle, sectionVisible,
} from '@/lib/cms/queries';

export const revalidate = 3600;

export default async function Home() {
  const [hero, techStack, contact, sections, settings] = await Promise.all([
    getHero(), getTechStack(), getContactSection(), getPageSections(), getSiteSettings(),
  ]);
  const roleTags = hero?.role_tags ?? [];

  return (
    <div className=''>
      <section
       className='h-screen custom-bg flex items-center justify-center'
      >
          <div className='flex flex-col items-center justify-center animate-fade-up animate-once animate-delay-500 animate-ease-in-out'>
            <h1 className='text-9xl font-bold bebas-font text-center '>
              <span className='text-white'>{hero?.headline}</span>
            </h1>
            {(hero?.intro_prefix || hero?.highlight_name) && (
              <h2 className='text-6xl font-bold bebas-font text-white'>
                {hero?.intro_prefix} <span className='gradient-text'>{hero?.highlight_name}</span>
              </h2>
            )}
            {roleTags.length > 0 && (
              <h2 className='text-4xl font-bold bebas-font text-white '>
                {roleTags.map((tag, i) => (
                  <span key={tag}>
                    {i > 0 && ' | '}
                    <span className='gradient-peach-pink'>{tag}</span>
                  </span>
                ))}
              </h2>
            )}
          </div>
      </section>
      {/* Tech Stack */}
      {sectionVisible(sections, 'tech_stack') && (
      <section className="flex flex-col items-center gap-y-5 bg-[#f1f5f9] dark:bg-[#1a1a2e]">
        <div className='lg:py-16 py-10 flex flex-col items-center gap-y-2'>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200">{sectionTitle(sections, 'tech_stack', 'Tech Stack')}</h1>
          <div className='w-28 h-1 rounded-full bg-gray-800 dark:bg-gray-200'></div>
        </div>

        {/* Dynamic Tech Stack Grid: dark-mode variants switch via CSS, so no client-side theme check is needed */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-x-20 gap-y-10 md:gap-16 pb-16">
          {techStack.map((tech) => (
            <div key={tech.id}>
              <img
                src={tech.icon_url}
                className={`h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 hover:animate-pulse hover:animate-once hover:animate-duration-[1000ms] ${tech.icon_dark_url ? 'dark:hidden' : ''}`}
                alt={tech.name}
              />
              {tech.icon_dark_url && (
                <img
                  src={tech.icon_dark_url}
                  className="hidden dark:block h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 hover:animate-pulse hover:animate-once hover:animate-duration-[1000ms]"
                  alt={tech.name}
                />
              )}
            </div>
          ))}
        </div>
      </section> 
      )}
      <ContactForm contact={contact} endpoint={settings?.formspree_endpoint} />
    </div>
  );
}
