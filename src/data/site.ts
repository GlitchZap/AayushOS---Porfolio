// Site-wide configuration. Fill the empty strings before launch; every surface
// that depends on them shows a clear placeholder until then.

export const site = {
  /** Public URL, e.g. 'https://aayushkumar.dev'. Used for canonical, Open Graph and sitemap. */
  url: 'https://aayushkumar-one.vercel.app',
  title: 'Aayush Kumar | Software Engineer & Product Builder',
  description:
    'Final-year CSE student at SRMIST (CGPA 9.41) building iOS apps, AI tools and full-stack products. Infosys iOS Developer Intern, ParentBud on the App Store.',
  /** Path under /public, e.g. '/resume/Aayush-Kumar-Resume.pdf'. Empty shows a placeholder. */
  resumePdf: '/resume/Aayush-Kumar-Resume.pdf',
  /**
   * Optional form endpoint that accepts a JSON POST and answers 2xx on success
   * (Formspree, Getform, Basin or your own). Without it, the contact form opens
   * the visitor's email app addressed to personal.contact.email.
   */
  contactEndpoint: '',
  version: '2026.12',
} as const
