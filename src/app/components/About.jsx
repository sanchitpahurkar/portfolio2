import React from 'react'
import Image from 'next/image';
import Markdown from './Markdown';

const About = ({ about, email }) => {
  return (
    <div className="flex lg:flex-row flex-col items-center justify-center min-h-screen p-8 lg:gap-5 gap-10">
      <div className="max-w-4xl lg:text-start  justify-center lg:w-[50%]">
        <div className=' mb-6 flex flex-col gap-y-1'>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200">{about?.heading ?? 'About Me'}</h1>
          <div className='w-28 h-1 rounded-full bg-gray-800 dark:bg-gray-200'></div>
        </div>
        <Markdown text={about?.bio_markdown} paragraphClassName="text-lg dark:text-gray-400 text-gray-800 leading-relaxed " />

        {about?.show_email && email && (
          <p className='text-lg dark:text-gray-400 text-gray-800 leading-relaxed mt-8'><span className='font-bold'>📧 Email : </span>{email}</p>
        )}
      </div>
      {about?.profile_image_url && (
        <div>
          <Image src={about.profile_image_url} className='md:h-96' alt="profile" width={384} height={384}/>
        </div>
      )}
    </div>
  )
}

export default About
