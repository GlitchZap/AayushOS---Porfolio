const education = {
  institution: 'SRM Institute of Science and Technology',
  short: 'SRMIST',
  degree: 'B.Tech, Computer Science and Engineering',
  period: '2023–2027',
  cgpa: '9.41',
  cgpaScale: '10',
} as const

export const personal = {
  name: 'Aayush Kumar',
  firstName: 'Aayush',
  initials: 'AK',
  headline: 'Final-year Computer Science Engineering student at SRMIST, building iOS apps, AI tools and full-stack products.',
  roles: [
    'Computer Science Engineering Student',
    'Aspiring Software Engineer',
    'Full-Stack Developer',
    'iOS Developer',
    'Product Builder',
  ],
  location: 'India',
  /** Used by the resume and Recruiter View. Built only from facts elsewhere in this folder. */
  summary:
    `Final-year Computer Science Engineering student at ${education.short} with a ${education.cgpa} CGPA. iOS Developer Intern at Infosys, sole engineer on a production website for Navdeep Shipping, and one of three developers of ParentBud, now on the App Store. Builds AI tools, IoT systems and containerized backends alongside.`,

  photo: {
    src: '/images/aayush-720.webp',
    small: '/images/aayush-256.webp',
    tiny: '/images/aayush-96.webp',
    alt: 'Portrait of Aayush Kumar',
  },
  intro: [
    "Hey, I'm Aayush, a Computer Science Engineering student who enjoys building things, exploring new technologies, and turning ideas into functional products.",
    'From developing native iOS applications to building full-stack platforms and experimenting with AI and IoT, I enjoy exploring different sides of software engineering.',
    "I'm particularly interested in product engineering, application development, and building technology that solves real problems.",
    'I believe in learning by building, taking ownership, and continuously challenging myself with new technologies.',
  ],
  education,
  schooling: [
    { school: 'Gyan Mandir Public School, New Delhi', detail: 'Class XII (CBSE): 76.4%, 2023' },
    { school: 'Gyan Mandir Public School, New Delhi', detail: 'Class X (CBSE): 91%, 2021' },
  ],
  interests: [
    'Software Engineering',
    'Full-Stack Development',
    'Native iOS Development',
    'Artificial Intelligence',
    'Cloud Computing',
    'Developer Tools',
    'Product Engineering',
    'UI/UX Engineering',
  ],
  // Edit freely: drawn from the interests above, not a claim of expertise.
  exploring: ['SwiftUI and native iOS patterns', 'Cloud computing on AWS', 'Applied AI in products'],
  philosophy: 'Learn by building, take ownership, and keep challenging myself with new technologies.',
  direction:
    'Product engineering and application development: building technology that solves real problems, from the first prototype to a release people can use.',
  contact: {
    /** From the resume. Empty values render as placeholders, never as invented links. */
    email: 'aayushkripl@gmail.com',
    linkedin: 'https://www.linkedin.com/in/aayush-kumar-30019728a/',
    github: 'https://github.com/GlitchZap',
  },
  timeline: [
    { year: '2023', text: 'Started B.Tech Computer Science Engineering at SRMIST.' },
    { year: '2024', text: 'Explored software development, AI/ML, and technical projects.' },
    { year: '2025', text: 'Frontend Developer Intern at Navdeep Shipping, then joined the Apple × SRM × Infosys iOS Student Developer Program.' },
    { year: '2026', text: 'iOS Developer Intern at Infosys Mysore; ParentBud published on the App Store.' },
    { year: '2027', text: 'Expected graduation.' },
  ],
} as const
