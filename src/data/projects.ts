import type { Project, ProjectCategory } from './types'

// Rule for this file: only verified facts, taken from the resume, the project
// READMEs on github.com/GlitchZap and the live sites. Nothing estimated.

export const categoryNames: Record<ProjectCategory, string> = {
  ios: 'iOS Development',
  web: 'Web Development',
  ai: 'AI / ML',
  iot: 'IoT',
}

export const projects: Project[] = [
  {
    id: 'parentbud',
    name: 'ParentBud',
    categoryLabel: 'iOS Application / Product Development',
    categories: ['ios', 'ai'],
    featured: true,
    flagship: true,
    icon: '/projects/parentbud/icon.webp',
    status: 'Published on the App Store',
    context: 'Apple × SRM × Infosys iOS Student Developer Program',
    summary:
      'A parenting support app with personalized guidance, a parent community and AI-assisted content. Published on the App Store, with 50+ downloads and 30+ active users at launch.',
    overview:
      'ParentBud gives parents personalized, pressure-free support built around their child’s age and real-life moments: guidance that adapts to them, a peer community, and short cards for tough moments. It was built in the Apple × SRM × Infosys iOS Student Developer Program and is published on the App Store.',
    problem:
      'Most parenting apps add pressure instead of easing it: rigid schedules, information overload and milestone comparisons. Parents need guidance that fits their situation and a place to hear from other parents.',
    vision:
      'Understand the parent first, then shape the app around them: a screener up front, support that follows from it, a community to lean on, and guidance short enough to use in the moment.',
    role: 'One of three developers, alongside Lovansh Tewatia and Krish Kumar, mentored by Shashidhar HS and Murugan A.',
    tech: ['swift', 'uikit', 'postgresql', 'supabase', 'llm', 'groq', 'ollama', 'google-auth', 'apple-auth'],
    features: [
      { title: 'Find Your Flow', body: 'Personalized guidance that adapts to the parent’s rhythm, with no rigid schedules.' },
      { title: 'ParentPods', body: 'A peer community where parents share, learn and find comfort around real moments.' },
      { title: 'Care Cards', body: 'Bite-sized guidance for tough moments such as stress, bonding and frustration.' },
      { title: 'AI guidance', body: 'Guidance content generated with LLM APIs.' },
    ],
    architecture: {
      nodes: [
        { label: 'iOS app', detail: 'Swift, MVC' },
        { label: 'Sign in', detail: 'Google and Apple' },
        { label: 'Data', detail: 'PostgreSQL on Supabase' },
        { label: 'AI content', detail: 'Groq API, Ollama' },
      ],
      note: 'A simplified view of how the pieces in the stack fit together.',
      shape: 'hub',
    },
    contributions: [
      'Built and shipped the app in Swift (MVC) with a PostgreSQL data model.',
      'Integrated LLMs through the Groq API and Ollama for guidance content.',
      'Worked on App Store review feedback and compliance improvements on the way to publication.',
    ],
    screenshots: [
      { src: '/projects/parentbud/app-6.webp', caption: 'Welcome', replaceWith: '', framed: true },
      { src: '/projects/parentbud/app-5.webp', caption: 'Home and child profile', replaceWith: '', framed: true },
      { src: '/projects/parentbud/app-1.webp', caption: 'Find Your Flow', replaceWith: '', framed: true },
      { src: '/projects/parentbud/app-2.webp', caption: 'Care Cards', replaceWith: '', framed: true },
      { src: '/projects/parentbud/app-3.webp', caption: 'ParentPods', replaceWith: '', framed: true },
      { src: '/projects/parentbud/app-4.webp', caption: 'Guidance card', replaceWith: '', framed: true },
    ],
    siteShots: [
      { src: '/projects/parentbud/site-1.webp', caption: 'Home', replaceWith: '' },
      { src: '/projects/parentbud/site-3.webp', caption: 'Features', replaceWith: '' },
      { src: '/projects/parentbud/site-4.webp', caption: 'Inside the app', replaceWith: '' },
      { src: '/projects/parentbud/site-5.webp', caption: 'Team', replaceWith: '' },
    ],
    screenshotKind: 'phone',
    challenges: [
      "Taking the app through Apple's App Store review: responding to reviewer feedback and making the compliance changes required for approval.",
    ],
    learnings: [
      'An app is finished when it passes review and reaches people, not when it builds. Publication is a phase of work with its own requirements.',
      'Review guidelines shape product and copy decisions as much as code.',
    ],
    links: {
      github: '',
      live: 'https://parentbud.vercel.app/',
      liveLabel: 'Developer website',
      appStore: 'https://apps.apple.com/us/app/parentbud/id6761531437',
    },
  },
  {
    id: 'forgeai',
    name: 'ForgeAI',
    categoryLabel: 'Generative AI / Agent Builder',
    categories: ['ai', 'web'],
    featured: true,
    status: 'Live on Render',
    summary:
      'An agent that builds agents: give it a short brief and a folder of documents, and it hands back a working, tested Q&A chatbot with an honest report of how good it is.',
    overview:
      'ForgeAI turns documents into a question-answering chatbot using retrieval-augmented generation and open-source LLMs. It interviews the requester, checks the brief can be answered from the documents, generates the agent, writes and judges its own test cases, improves it in a critic-optimizer loop, and reports dev and holdout results.',
    problem: 'A chatbot built over documents is easy to demo and hard to trust. Nobody knows how good it is until someone tests it properly.',
    solution:
      'Build the factory, not the chatbot: generate the agent, test it the way a QA engineer would, and report with evidence.',
    role: 'Built it end to end.',
    tech: ['python', 'fastapi', 'rag', 'llm', 'ollama', 'groq', 'react', 'typescript', 'docker', 'pytest', 'playwright'],
    features: [
      { title: 'Requirements interview', body: 'Asks the requester questions before building anything.' },
      { title: 'Groundability check', body: 'Checks the brief can be answered from the supplied documents.' },
      { title: 'Generated test cases', body: 'Writes test cases and judges the agent’s answers against them.' },
      { title: 'Critic-optimizer loop', body: 'Improves the agent, then reports dev and holdout results.' },
    ],
    architecture: {
      nodes: [
        { label: 'Web UI', detail: 'React' },
        { label: 'API', detail: 'FastAPI, Python' },
        { label: 'Models', detail: 'Ollama or Groq' },
        { label: 'Deploy', detail: 'Docker on Render' },
      ],
      note: 'A simplified view of how the pieces in the stack fit together.',
    },
    contributions: [
      'Tested with 40 pytest unit tests and 13 Playwright end-to-end tests.',
      'Containerized with Docker and deployed on Render.',
    ],
    screenshots: [
      { src: '/projects/forgeai/home.webp', caption: 'Live app, home', replaceWith: '' },
      { src: '/projects/forgeai/how-it-works.webp', caption: 'How it works', replaceWith: '' },
    ],
    screenshotKind: 'browser',
    challenges: [],
    learnings: [],
    links: { github: 'https://github.com/GlitchZap/ForgeAI', live: 'https://forgeai-vdn4.onrender.com' },
  },
  {
    id: 'vibeout',
    name: 'VibeOut',
    categoryLabel: 'IoT / AI / Fitness Technology',
    categories: ['iot', 'ai'],
    featured: true,
    status: 'Red Bull Basement Hackathon winner',
    context: 'Hackathon project',
    summary:
      'An emotion-aware fitness platform that reads heart rate, SpO2, facial expression and voice in real time and adapts the workout to how you feel.',
    overview:
      'VibeOut combines IoT vitals from an ESP32 and a MAX30102 sensor with AI emotion detection to adapt workouts in real time. It won the Red Bull Basement Hackathon.',
    problem: 'Most fitness experiences treat every session the same way, whatever state the person is in that day.',
    solution:
      'Read heart rate, SpO2, facial expression and voice during a session, process them in real time, and use them to shape the workout.',
    role: 'Built the Python and FastAPI data pipeline.',
    tech: ['python', 'fastapi', 'esp32', 'max30102', 'react', 'tailwind', 'ml', 'gemini', 'realtime'],
    hardware: [
      { name: 'MAX30102', detail: 'Pulse oximetry and heart-rate sensor module.' },
      { name: 'ESP32', detail: 'Wi-Fi capable microcontroller that reads the sensor and sends the data on.' },
    ],
    features: [
      { title: 'Four live streams', body: 'Facial expression, voice, heart rate and SpO2.' },
      { title: 'Emotion detection', body: 'CNN for facial expression, LSTM for voice, Gemini API for video analysis.' },
      { title: 'Adaptive workouts', body: 'Exercises chosen from the person’s state.' },
    ],
    architecture: {
      nodes: [
        { label: 'Sensors', detail: 'ESP32, MAX30102' },
        { label: 'Pipeline', detail: 'Python, FastAPI' },
        { label: 'Models', detail: 'CNN, LSTM, Gemini' },
        { label: 'Interface', detail: 'React, Tailwind' },
      ],
      note: 'A hackathon prototype. It is not a medical device and makes no clinical claims.',
    },
    contributions: [
      'Built the Python/FastAPI data pipeline ingesting four concurrent streams (facial expression, voice, heart rate, SpO2) from ESP32 and MAX30102 sensors.',
      'Fixed data reliability by aligning streams that arrive at different rates by timestamp, and by handling device-server failures.',
    ],
    screenshots: [
      { src: '/projects/vibeout/session.webp', caption: 'Live session', replaceWith: '' },
      { src: '/projects/vibeout/dashboard.webp', caption: 'Heart-rate dashboard', replaceWith: '' },
      { src: '/projects/vibeout/exercises.webp', caption: 'Exercises of the day', replaceWith: '' },
      { src: '/projects/vibeout/hardware.webp', caption: 'ESP32 and MAX30102 setup', replaceWith: '', kind: 'photo' },
    ],
    screenshotKind: 'browser',
    challenges: ['Aligning four data streams that arrive at different rates, and keeping the pipeline running through device-server failures.'],
    learnings: [],
    links: { github: 'https://github.com/GlitchZap/VibeOut' },
  },
  {
    id: 'mega-marine',
    name: 'Mega Marine',
    categoryLabel: 'Web Development / Client Project',
    categories: ['web'],
    featured: true,
    status: 'Live',
    context: 'Internship at Navdeep Shipping & Container Yard',
    summary:
      'The production website for Mega Marine Container Terminals, built as sole engineer from the client’s requirements through to deployment.',
    overview:
      'As a Frontend Developer Intern at Navdeep Shipping & Container Yard, I built the Mega Marine Container Terminals website on my own. It is the production website the client’s business runs on today.',
    problem: 'A logistics business needed its requirements turned into a production website.',
    solution:
      'A React, TypeScript and Tailwind CSS website, taken from requirements to deployment by one engineer, that the client’s business runs on today.',
    role: 'Sole engineer: design, development, testing, debugging and deployment.',
    tech: ['react', 'typescript', 'tailwind'],
    features: [
      { title: 'Requirements', body: 'Translating the client’s business requirements into a plan.' },
      { title: 'Design', body: 'Planning the interface before writing code.' },
      { title: 'Build', body: 'Developing the site in React, TypeScript and Tailwind CSS.' },
      { title: 'Ship', body: 'Testing, debugging and deploying the production site.' },
    ],
    contributions: [
      'Translated a logistics client’s business requirements into a production web application.',
      'Owned design, development, testing, debugging and deployment.',
    ],
    screenshots: [{ src: '/projects/mega-marine/home.webp', caption: 'Live site, home page', replaceWith: '' }],
    screenshotKind: 'browser',
    challenges: [],
    learnings: [],
    links: { github: '', live: 'https://megamarinect.in/' },
  },
  {
    id: 'onboardx',
    name: 'OnBoardX',
    categoryLabel: 'IoT / Full-Stack Development',
    categories: ['iot', 'web', 'ai'],
    featured: false,
    summary: 'A low-cost IoT telemetry dongle and vehicle monitoring system with live tracking, abnormal-driving alerts and a telemetry dashboard.',
    overview:
      'OnBoardX processes live sensor data (acceleration, velocity, GPS) from ESP32 and Raspberry Pi devices for real-time vehicle tracking, and uses machine learning to flag abnormal driving.',
    problem: 'Telematics hardware for vehicles is usually expensive and closed.',
    solution: 'A low-cost dongle built from ESP32 and Raspberry Pi hardware, with a FastAPI backend, ML-based alerts and a live dashboard.',
    role: 'Backend and machine learning: the FastAPI service for live sensor data and the abnormal-driving model.',
    tech: ['esp32', 'raspberrypi', 'python', 'fastapi', 'flask', 'scikit-learn', 'firebase', 'react'],
    features: [
      { title: 'Live telemetry', body: 'Acceleration, velocity and GPS streamed from the devices.' },
      { title: 'Abnormal-driving alerts', body: 'A scikit-learn model flags unusual driving and triggers alerts.' },
      { title: 'Telemetry dashboard', body: 'Live graphs and location tracking.' },
    ],
    architecture: {
      nodes: [
        { label: 'Devices', detail: 'ESP32, Raspberry Pi' },
        { label: 'Backend', detail: 'FastAPI, Python' },
        { label: 'ML', detail: 'scikit-learn' },
        { label: 'Output', detail: 'Dashboard and alerts' },
      ],
      note: 'A simplified view of how the pieces in the stack fit together.',
    },
    contributions: [
      'Built the FastAPI backend that processes live sensor data from ESP32 and Raspberry Pi devices.',
      'Applied machine learning (scikit-learn) to flag abnormal driving, triggering automated alerts and a live telemetry dashboard.',
    ],
    screenshots: [
      { src: '/projects/onboardx/overview.webp', caption: 'Project overview', replaceWith: '' },
      { src: '/projects/onboardx/innovation.webp', caption: 'How the data flows', replaceWith: '' },
      { src: '/projects/onboardx/hardware.webp', caption: 'Prototype hardware', replaceWith: '', kind: 'photo' },
    ],
    screenshotKind: 'browser',
    challenges: [],
    learnings: [],
    links: { github: 'https://github.com/GlitchZap/Project-OnBoardX' },
  },
  {
    id: 'local-biz-sales-agent',
    name: 'Local Biz Sales Agent',
    categoryLabel: 'AI Agent Skill / Python',
    categories: ['ai'],
    featured: false,
    status: 'Open source, MIT',
    summary:
      'An AI agent skill that finds local businesses without websites in any city, verifies them, researches contacts and competitors, scores leads, drafts outreach and tracks it all in an Excel CRM.',
    overview:
      'Local Biz Sales Agent is an agent skill for prospecting. It finds local businesses that have no website, checks they are real, researches contacts and competitors, scores each lead, drafts outreach, and keeps the pipeline in a seven-sheet Excel workbook.',
    problem: 'Finding small businesses that need a website, and keeping track of outreach to them, is slow manual work.',
    solution: 'Package the whole workflow as a skill any coding agent can run, with a small Python CLI that maintains the CRM.',
    role: 'Author: wrote the skill and its Python CRM tooling, released under the MIT licence.',
    tech: ['python', 'llm'],
    features: [
      { title: 'Find and verify', body: 'Local businesses without websites, in any city or country.' },
      { title: 'Research', body: 'Contacts, reviews and competitors for each lead.' },
      { title: 'Score and draft', body: 'Lead scoring and drafted outreach.' },
      { title: 'Excel CRM', body: 'A seven-sheet workbook kept up to date by a Python CLI.' },
    ],
    contributions: ['Wrote the skill and its Python CRM tooling.'],
    screenshots: [
      { src: '/projects/local-biz-sales-agent/repo.webp', caption: 'Repository', replaceWith: '' },
      { src: '/projects/local-biz-sales-agent/readme.webp', caption: 'README', replaceWith: '' },
    ],
    screenshotKind: 'browser',
    challenges: [],
    learnings: [],
    links: { github: 'https://github.com/GlitchZap/local-biz-sales-agent' },
  },
  {
    id: 'neurosense',
    name: 'NeuroSenseAI',
    categoryLabel: 'Deep Learning / Academic Project',
    categories: ['ai'],
    featured: false,
    context: 'Academic project',
    summary: 'A multimodal Parkinson’s screening model that combines voice features and spiral drawings, served through FastAPI.',
    overview:
      'NeuroSenseAI fuses two signals: voice features (MFCC, jitter, shimmer) through an LSTM, and spiral-drawing images through a MobileNetV2 CNN. The model is served through a FastAPI backend.',
    problem: 'Screening signals for Parkinson’s show up in more than one place, and a single-signal model sees only part of the picture.',
    solution: 'Fuse a voice model and a drawing model into one multimodal prediction.',
    role: 'Developed the deep learning model and the FastAPI backend that serves it.',
    tech: ['python', 'tensorflow', 'ml', 'fastapi'],
    features: [
      { title: 'Voice model', body: 'LSTM over MFCC, jitter and shimmer features.' },
      { title: 'Drawing model', body: 'MobileNetV2 CNN over spiral-drawing images.' },
      { title: 'Serving', body: 'A FastAPI backend.' },
    ],
    contributions: ['Developed the deep learning model and its FastAPI backend.'],
    screenshots: [],
    screenshotKind: 'browser',
    challenges: [],
    learnings: [],
    links: { github: '' },
  },
]

export const flagship = projects.find((p) => p.flagship)!

export function getProject(id: string) {
  return projects.find((p) => p.id === id)
}
