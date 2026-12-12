import type { Experience } from './types'

// Separate entries on purpose: the internships and the student program are
// different experiences and must never be merged.
export const experience: Experience[] = [
  {
    id: 'infosys',
    organization: 'Infosys',
    role: 'iOS Developer Intern',
    kind: 'Internship',
    location: 'Mysore, India',
    period: 'March–April 2026',
    summary: 'iOS development in an Agile team, from App Store review fixes to REST API integration.',
    points: [
      'Worked on iOS application review and disclaimer-related improvements following Apple App Store review feedback.',
      'Integrated REST APIs into application workflows.',
      'Contributed to an approximately 25% reduction in API-related overhead.',
      'Served as Scrum Master for a 10-member Agile team: sprint planning, stand-ups and dependency tracking in Jira, resolving blockers directly with engineers.',
      'Chose modular Swift components over a quicker one-off implementation to ease future changes and REST API integration, documented the trade-off, and met committed sprint deliverables.',
    ],
    tech: ['swift', 'ios-dev', 'rest', 'agile', 'jira', 'xcode'],
    logo: '',
    monogram: 'In',
  },
  {
    id: 'apple-program',
    organization: 'Apple × SRM × Infosys',
    role: 'iOS Student Developer Program',
    kind: 'Program',
    period: 'July 2025–Present',
    summary: 'Native iOS development with Swift, SwiftUI, and Xcode, alongside UI/UX and design thinking.',
    selection:
      'Selected in the top 100 of 1,200+ applicants, through bootcamp and finalist rounds.',
    selectionStages: ['1,200+ applicants', 'Bootcamp selection', 'Top 100 finalists'],
    points: [
      'Native iOS development in Swift.',
      'Building interfaces with SwiftUI and Storyboard in Xcode.',
      'UI/UX and design thinking applied to application development.',
      'ParentBud, now on the App Store, was developed within the program.',
    ],
    tech: ['swift', 'swiftui', 'storyboard', 'xcode', 'uiux', 'design-thinking'],
    logo: '',
    monogram: 'A×S',
  },
  {
    id: 'navdeep',
    organization: 'Navdeep Shipping & Container Yard',
    role: 'Frontend Developer Intern',
    kind: 'Internship',
    period: 'May–July 2025',
    summary: 'Sole engineer on the production website the client’s business runs on today.',
    points: [
      'As sole engineer, translated a logistics client’s business requirements into a production web application built in React, TypeScript and Tailwind CSS.',
      'Owned design, development, testing, debugging and deployment; the site is the production website the client’s business runs on today.',
    ],
    tech: ['react', 'typescript', 'tailwind'],
    logo: '',
    monogram: 'NS',
  },
]
