// Single source of truth for every CMS-managed table.
// Drives the admin forms (client), request validation (server) and the API routes.
// Keep this file free of server-only imports: it is bundled into the admin UI.

export type FieldType =
  | 'text'
  | 'textarea'
  | 'markdown'
  | 'url'
  | 'image'
  | 'email'
  | 'date'
  | 'boolean'
  | 'tags'

export interface FieldDef {
  name: string
  label: string
  type: FieldType
  required?: boolean
  help?: string
  /** Storage folder used by the image uploader. */
  folder?: string
}

export interface EntityDef {
  key: string
  table: string
  label: string
  description: string
  kind: 'singleton' | 'collection' | 'keyed'
  /** Column shown as the row title in admin lists. */
  titleField?: string
  /** Column shown under the title in admin lists. */
  subtitleField?: string
  /** Singular name for "Add …" and "Edit …". */
  noun?: string
  /** For 'keyed' tables: the text primary key column. */
  primaryKey?: string
  fields: FieldDef[]
}

const publishedField: FieldDef = { name: 'is_published', label: 'Published', type: 'boolean' }

export const ENTITIES: EntityDef[] = [
  {
    key: 'site-settings',
    table: 'site_settings',
    label: 'Site settings',
    description: 'Browser title, SEO description, navbar brand, favicon and contact details.',
    kind: 'singleton',
    fields: [
      { name: 'site_title', label: 'Site title', type: 'text', required: true },
      { name: 'site_description', label: 'SEO description', type: 'textarea' },
      { name: 'brand_name', label: 'Navbar brand name', type: 'text', required: true },
      { name: 'favicon_url', label: 'Favicon', type: 'image', folder: 'site' },
      { name: 'contact_email', label: 'Contact email', type: 'email', help: 'Shown on the About page.' },
      { name: 'formspree_endpoint', label: 'Formspree endpoint', type: 'url', help: 'Where the contact form posts, e.g. https://formspree.io/f/xxxx' },
    ],
  },
  {
    key: 'hero',
    table: 'hero',
    label: 'Hero',
    description: 'The big greeting at the top of the home page.',
    kind: 'singleton',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text', required: true },
      { name: 'intro_prefix', label: 'Intro prefix', type: 'text', help: 'e.g. "I am"' },
      { name: 'highlight_name', label: 'Highlighted name', type: 'text' },
      { name: 'role_tags', label: 'Role tags', type: 'tags', help: 'Comma separated, e.g. JAVA, Full-Stack, Cloud' },
    ],
  },
  {
    key: 'about',
    table: 'about',
    label: 'About',
    description: 'About page bio and profile photo.',
    kind: 'singleton',
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', required: true },
      { name: 'bio_markdown', label: 'Bio', type: 'markdown', required: true, help: 'Supports **bold**, *italic*, [links](https://…) and blank-line paragraphs.' },
      { name: 'profile_image_url', label: 'Profile image', type: 'image', folder: 'profile' },
      { name: 'show_email', label: 'Show contact email', type: 'boolean' },
    ],
  },
  {
    key: 'contact',
    table: 'contact_section',
    label: 'Contact section',
    description: 'Copy around the contact form on the home page.',
    kind: 'singleton',
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', required: true },
      { name: 'blurb', label: 'Blurb', type: 'textarea' },
      { name: 'subheading', label: 'Sub-heading', type: 'text' },
      { name: 'submit_label', label: 'Submit button label', type: 'text', required: true },
    ],
  },
  {
    key: 'sections',
    table: 'page_sections',
    label: 'Section titles',
    description: 'Headings of the Tech Stack, Projects, Experience and Certifications sections.',
    kind: 'keyed',
    primaryKey: 'key',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'subtitle', label: 'Subtitle', type: 'text' },
      { name: 'is_visible', label: 'Visible', type: 'boolean' },
    ],
  },
  {
    key: 'navigation',
    table: 'nav_links',
    label: 'Navigation',
    description: 'Navbar links, including the Resume link.',
    kind: 'collection',
    titleField: 'label',
    subtitleField: 'href',
    noun: 'link',
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'href', label: 'Link', type: 'url', required: true, help: 'Internal path like /projects or a full URL.' },
      { name: 'is_external', label: 'Open in new tab', type: 'boolean' },
      publishedField,
    ],
  },
  {
    key: 'socials',
    table: 'social_links',
    label: 'Social links',
    description: 'Icons in the footer.',
    kind: 'collection',
    titleField: 'platform',
    subtitleField: 'href',
    noun: 'social link',
    fields: [
      { name: 'platform', label: 'Platform', type: 'text', required: true },
      { name: 'href', label: 'Link', type: 'url', required: true, help: 'Full URL or mailto:you@example.com' },
      { name: 'icon_url', label: 'Icon', type: 'image', required: true, folder: 'social' },
      publishedField,
    ],
  },
  {
    key: 'tech-stack',
    table: 'tech_stack',
    label: 'Tech stack',
    description: 'Logos in the Tech Stack grid on the home page.',
    kind: 'collection',
    titleField: 'name',
    noun: 'technology',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'icon_url', label: 'Icon', type: 'image', required: true, folder: 'tech' },
      { name: 'icon_dark_url', label: 'Icon (dark mode)', type: 'image', folder: 'tech', help: 'Optional variant shown in dark mode.' },
      publishedField,
    ],
  },
  {
    key: 'projects',
    table: 'projects',
    label: 'Projects',
    description: 'Project cards on the Projects page.',
    kind: 'collection',
    titleField: 'title',
    subtitleField: 'description',
    noun: 'project',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image_url', label: 'Image', type: 'image', folder: 'projects' },
      { name: 'github_url', label: 'GitHub URL', type: 'url' },
      { name: 'live_url', label: 'Live URL', type: 'url' },
      publishedField,
    ],
  },
  {
    key: 'experience',
    table: 'experiences',
    label: 'Experience',
    description: 'Entries on the Experience page.',
    kind: 'collection',
    titleField: 'role',
    subtitleField: 'company',
    noun: 'experience',
    fields: [
      { name: 'role', label: 'Role', type: 'text', required: true },
      { name: 'company', label: 'Company', type: 'text' },
      { name: 'logo_url', label: 'Logo', type: 'image', folder: 'logos' },
      { name: 'start_date', label: 'Start date', type: 'date' },
      { name: 'end_date', label: 'End date', type: 'date', help: 'Leave empty for "Present".' },
      { name: 'date_label', label: 'Date label override', type: 'text', help: 'Shown instead of the formatted dates when set.' },
      { name: 'link_url', label: 'Link', type: 'url' },
      publishedField,
    ],
  },
  {
    key: 'certifications',
    table: 'certifications',
    label: 'Certifications',
    description: 'Entries on the Certifications page.',
    kind: 'collection',
    titleField: 'name',
    subtitleField: 'issuer',
    noun: 'certification',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'issuer', label: 'Issuer', type: 'text' },
      { name: 'logo_url', label: 'Logo', type: 'image', folder: 'logos' },
      { name: 'issued_on', label: 'Issued on', type: 'date' },
      { name: 'date_label', label: 'Date label override', type: 'text', help: 'e.g. "January - March 2025". Shown instead of the formatted date when set.' },
      { name: 'credential_url', label: 'Certificate URL', type: 'url' },
      publishedField,
    ],
  },
]

export function getEntity(key: string): EntityDef | undefined {
  return ENTITIES.find((e) => e.key === key)
}

/** Order of the admin navigation and dashboard: page content, then page furniture. */
export const ADMIN_ENTITIES = [
  'hero', 'about', 'projects', 'experience', 'certifications', 'tech-stack', 'contact',
  'sections', 'navigation', 'socials', 'site-settings',
].map((key) => getEntity(key)!)
