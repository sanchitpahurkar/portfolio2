-- v3 seed: all content that was hardcoded in v2 JSX, copied verbatim.
-- Asset paths keep pointing at /public/assets and the existing S3 bucket; both keep working.

insert into public.site_settings (id, site_title, site_description, brand_name, favicon_url, contact_email, formspree_endpoint)
values (
  1,
  'Sanchit Pahurkar',
  'Portfolio of Sanchit Pahurkar - Software Developer working on Java/Spring Boot backends, Cloud and Docker/Linux.',
  'Sanchit Pahurkar',
  '/assets/favicon.ico',
  'sanchit.pahurkar@gmail.com',
  'https://formspree.io/f/mnnvygpr'
)
on conflict (id) do nothing;

insert into public.hero (id, headline, intro_prefix, highlight_name, role_tags)
values (1, 'HELLO WORLD!', 'I am', 'Sanchit', array['JAVA', 'Full-Stack', 'Cloud'])
on conflict (id) do nothing;

insert into public.about (id, heading, bio_markdown, profile_image_url, show_email)
values (
  1,
  'About Me',
  'I’m a Software Developer currently working on building secure and scalable **Backend Applications using Java/Spring Boot**, **Cloud**, **Docker/Linux**. I aim to work and contribute to building effective and secure backend systems. Looking forward to project collaborations.',
  'https://sanchitpahurkar.s3.us-east-1.amazonaws.com/me.png',
  true
)
on conflict (id) do nothing;

insert into public.contact_section (id, heading, blurb, subheading, submit_label)
values (
  1,
  'Get in touch',
  'Have something you''d like to build together?🚀 Whether it’s code, design, or collaboration — I''d love to hear from you!',
  'Connect with me',
  'Send'
)
on conflict (id) do nothing;

insert into public.page_sections (key, title) values
  ('tech_stack', 'Tech Stack'),
  ('projects', 'Projects'),
  ('experience', 'Experience'),
  ('certifications', 'Certifications')
on conflict (key) do nothing;

-- Collections are only seeded when empty so re-running never duplicates rows.
do $$
begin
  if not exists (select 1 from public.nav_links) then
    insert into public.nav_links (label, href, is_external, sort_order) values
      ('Projects', '/projects', false, 1),
      ('Experience', '/experience', false, 2),
      ('About', '/about', false, 3),
      ('Certifications', '/certifications', false, 4),
      ('Resume', 'https://drive.google.com/file/d/1EuyrIhVlcY4bX6BbL0Z72k7XoYXaLOIM/view?usp=sharing', true, 5);
  end if;

  if not exists (select 1 from public.social_links) then
    insert into public.social_links (platform, href, icon_url, sort_order) values
      ('GitHub', 'https://github.com/sanchitpahurkar', '/assets/github.png', 1),
      ('LinkedIn', 'https://www.linkedin.com/in/sanchit-pahurkar/', '/assets/linkedin.png', 2),
      ('Email', 'mailto:sanchit.pahurkar@gmail.com', '/assets/email.png', 3);
  end if;

  if not exists (select 1 from public.tech_stack) then
    insert into public.tech_stack (name, icon_url, icon_dark_url, sort_order) values
      ('Java', '/assets/java.png', null, 1),
      ('C++', '/assets/cpp.png', null, 2),
      ('mySQL', '/assets/mysql.png', null, 3),
      ('JavaScript', '/assets/js.png', null, 4),
      ('Tailwind CSS', '/assets/tailwind.png', null, 5),
      ('Spring Boot', '/assets/springboot.png', null, 6),
      ('ReactJs', '/assets/react.webp', null, 7),
      ('AWS Cloud', '/assets/aws.png', '/assets/awsdarksq.png', 8),
      ('Docker', '/assets/docker.webp', null, 9),
      ('GitHub', '/assets/github black.png', '/assets/github.png', 10),
      ('VS Code', '/assets/vscode.png', null, 11),
      ('Postman', '/assets/postman.png', null, 12);
  end if;

  if not exists (select 1 from public.projects) then
    insert into public.projects (title, description, image_url, github_url, live_url, sort_order) values
      ('RedBus Clone', 'A bus booking backend-system with secure authentication, built using Spring Boot, JWT Auth, mySQL.', '/assets/redbus.png', null, null, 1),
      ('QuickBlog', 'Full-stack blogging application powered by AI and AWS Cloud', '/assets/quickblog.png', 'https://github.com/sanchitpahurkar/QuickBlog', 'https://quick-blog-eight-weld.vercel.app/', 2),
      ('HomeScope', 'Full-stack application designed to predict house prices', 'https://sanchitpahurkar.s3.us-east-1.amazonaws.com/homescope.jpeg', 'https://github.com/sanchitpahurkar/HomeScope', null, 3),
      ('EventEase', 'Contributed to EventEase, a campus event management platform for hosting and managing the events', 'https://sanchitpahurkar.s3.us-east-1.amazonaws.com/eventease.png', 'https://github.com/sanchitpahurkar/EventEase-Mini_Project/', 'https://event-ease-xi-nine.vercel.app/', 4),
      ('Job Tracker', 'One-place to track all your Job Applications', '/assets/jobtracker.png', 'https://github.com/sanchitpahurkar/job-tracker', null, 5),
      ('PrimeFlix', 'A quick movie seach and save app using APIs and Clerk Auth', '/assets/primeflix.png', 'https://github.com/sanchitpahurkar/PrimeFlix', 'https://primeflix-gamma.vercel.app/', 6),
      ('ReactJs Component Library', 'A collection of custom ReactJs components for faster development', '/assets/componentlibrary.png', 'https://github.com/sanchitpahurkar/Minture---ReactJs-Component-Library', 'https://minture-react-js-component-library.vercel.app/', 7),
      ('Flask Todo List', 'A Todo List web-app built using Flask and SQLite', '/assets/flasktodo.png', 'https://github.com/sanchitpahurkar/flask-tutorial', 'https://flask-todo-c750.onrender.com/', 8),
      ('Signature Verification App', 'A signature verification ML model classifying signatures in Forged and Genuine categories', '/assets/mangoclassifier.png', 'https://github.com/sanchitpahurkar/RESNET50_CEDAR_SIGNATURE_VERIFICATION', 'https://resnet50signatureverfication.streamlit.app/', 9);
  end if;

  if not exists (select 1 from public.experiences) then
    insert into public.experiences (role, company, logo_url, start_date, end_date, date_label, link_url, sort_order) values
      ('Digital Specialist Engineer', 'Infosys', '/assets/infosys.jpg', '2026-06-22', null, 'June 22, 2026 - Present', null, 1),
      ('Software Developer Intern', 'Capgemini', '/assets/capgemini.png', '2026-01-05', '2026-04-06', 'Jan 5, 2026 - Apr 6, 2026', null, 2),
      ('Solutions Architecture Job Simulation', 'Forage', '/assets/forage.png', '2025-06-23', '2025-06-23', 'June 23, 2025', 'https://drive.google.com/file/d/1BwYeN0wlVIzVqiVtk3O6eCD0TUERNkUL/view', 3);
  end if;

  if not exists (select 1 from public.certifications) then
    insert into public.certifications (name, issuer, logo_url, issued_on, date_label, credential_url, sort_order) values
      ('AWS Certified Cloud Practitioner', 'Amazon Web Services', '/assets/aws-badge.png', '2025-09-22', 'September 22, 2025', 'https://sanchitpahurkar.s3.us-east-1.amazonaws.com/AWS+Certified+Cloud+Practitioner+certificate.pdf', 1),
      ('Solutions Architecture Job Simulation', 'Forage', '/assets/forage.png', '2025-06-23', 'June 23, 2025', 'https://drive.google.com/file/d/1BwYeN0wlVIzVqiVtk3O6eCD0TUERNkUL/view', 2),
      ('AI-ML Virtual Internship', 'EduSkills', '/assets/eduskills.jpeg', '2025-03-31', 'January - March 2025', 'https://drive.google.com/file/d/14ta4nmZEq-xYg81suxrLpTMWpisB_Wvn/view', 3),
      ('Web Development with HTML5, CSS3, & JS', 'edX', '/assets/edx.svg', '2024-05-11', 'May 11, 2024', 'https://drive.google.com/file/d/1efq6uEltlG2T--5kaylQkoNYwuVDN4OC/view', 4),
      ('AWS Academy Graduate - AWS Academy Machine Learning Foundations', 'AWS Academy', '/assets/awsml.png', '2023-10-25', 'Oct 25, 2023', 'https://drive.google.com/file/d/1iKe1mOedNHynwi_W6qcnoC1OkxpB7pg4/view', 5),
      ('Databases and SQL for Data Science with Python', 'Coursera', '/assets/coursera.png', '2023-07-19', 'July 19, 2023', 'https://drive.google.com/file/d/17lJ2APfFHtdQoj9jHAEQZk7xeehiIMZT/view', 6),
      ('Python for Data Science, AI & Development', 'Coursera', '/assets/coursera.png', '2023-07-19', 'July 19, 2023', 'https://drive.google.com/file/d/1lxLqk80L3-iGQn0O4SwHsN8VRQ8GO-oc/view', 7),
      ('Git and GitHub - 365 Data Science', '365 Data Science', '/assets/365.png', '2022-11-16', 'Nov 16, 2022', 'https://drive.google.com/file/d/17lOgUgLfG5GQ2mRyngWabsUOWX-EmeQi/view', 8);
  end if;
end $$;
