import type { Tech, TechCategory } from './types'

export const techCategories: TechCategory[] = [
  'Languages',
  'Frontend',
  'Backend',
  'iOS',
  'Databases',
  'AI and ML',
  'Cloud and DevOps',
  'Embedded and IoT',
  'Tools and Testing',
  'Soft Skills and Others',
]

// One registry for every technology shown anywhere. Entries with no category
// are project-specific (hardware, integrations) and stay out of the explorer.
// No proficiency levels on purpose: this shows breadth and where each was used.
export const tech: Tech[] = [
  { id: 'c', name: 'C', categories: ['Languages'], description: 'A compiled, low-level language for systems programming.', icon: 'siC' },
  { id: 'cpp', name: 'C++', categories: ['Languages'], description: 'C extended with classes, templates, and a rich standard library.', icon: 'siCplusplus' },
  { id: 'python', name: 'Python', categories: ['Languages'], description: 'A general-purpose language for scripting, backends, and data work.', icon: 'siPython' },
  { id: 'java', name: 'Java', categories: ['Languages'], description: 'An object-oriented language that runs on the JVM.', icon: 'siOpenjdk' },
  { id: 'javascript', name: 'JavaScript', categories: ['Languages', 'Frontend'], description: 'The language of the web, in browsers and on servers.', icon: 'siJavascript' },
  { id: 'swift', name: 'Swift', categories: ['Languages', 'iOS'], description: "Apple's language for building apps across its platforms.", icon: 'siSwift' },
  { id: 'typescript', name: 'TypeScript', categories: ['Languages', 'Frontend'], description: 'JavaScript with static types.', icon: 'siTypescript' },
  { id: 'shell', name: 'Shell scripting', categories: ['Languages'], description: 'Automating tasks from the command line.', icon: 'siGnubash' },
  { id: 'sql', name: 'SQL', categories: ['Languages'], description: 'The standard language for querying relational databases.', icon: 'database' },

  { id: 'react', name: 'React', categories: ['Frontend'], description: 'A JavaScript library for building interfaces from components.', icon: 'siReact' },
  { id: 'html', name: 'HTML5', categories: ['Frontend'], description: 'The markup language that structures web pages.', icon: 'siHtml5' },
  { id: 'css', name: 'CSS3', categories: ['Frontend'], description: 'The style sheet language for layout and visual design on the web.', icon: 'siCss' },

  { id: 'tailwind', name: 'Tailwind CSS', categories: ['Frontend'], description: 'Utility-first CSS for building interfaces quickly.', icon: 'siTailwindcss' },

  { id: 'fastapi', name: 'FastAPI', categories: ['Backend'], description: 'A Python framework for building typed, fast APIs.', icon: 'siFastapi' },
  { id: 'flask', name: 'Flask', categories: ['Backend'], description: 'A lightweight Python web framework.', icon: 'siFlask' },
  { id: 'rest', name: 'REST APIs', categories: ['Backend'], description: 'Web APIs designed around resources and standard HTTP methods.', icon: 'network' },

  { id: 'uikit', name: 'UIKit', categories: ['iOS'], description: "Apple's established framework for building iOS interfaces in code.", icon: 'smartphone' },
  { id: 'swiftui', name: 'SwiftUI', categories: ['iOS'], description: "Apple's declarative framework for building interfaces.", icon: 'layers' },
  { id: 'storyboard', name: 'Storyboard', categories: ['iOS'], description: "Xcode's visual editor for laying out UIKit screens and flows.", icon: 'layout' },
  { id: 'xcode', name: 'Xcode', categories: ['iOS'], description: "Apple's IDE for building, testing, and shipping apps.", icon: 'siXcode' },

  { id: 'mysql', name: 'MySQL', categories: ['Databases'], description: 'A widely used open-source relational database.', icon: 'siMysql' },
  { id: 'postgresql', name: 'PostgreSQL', categories: ['Databases'], description: 'An open-source relational database known for extensibility.', icon: 'siPostgresql' },
  { id: 'supabase', name: 'Supabase', categories: ['Databases'], description: 'A backend platform built on PostgreSQL, with auth and auto-generated APIs.', icon: 'siSupabase' },
  { id: 'firebase', name: 'Firebase', categories: ['Databases'], description: "Google's app platform with hosted databases, auth, and messaging.", icon: 'siFirebase' },

  { id: 'ml', name: 'Machine learning', categories: ['AI and ML'], description: 'Models that learn patterns from data, including CNNs and LSTMs.', icon: 'brain' },
  { id: 'scikit-learn', name: 'scikit-learn', categories: ['AI and ML'], description: 'Classic machine learning in Python.', icon: 'siScikitlearn' },
  { id: 'tensorflow', name: 'TensorFlow', categories: ['AI and ML'], description: 'A framework for building and training deep learning models.', icon: 'siTensorflow' },
  { id: 'pandas', name: 'pandas', categories: ['AI and ML'], description: 'Data frames and analysis in Python.', icon: 'siPandas' },
  { id: 'numpy', name: 'NumPy', categories: ['AI and ML'], description: 'Numerical arrays and maths in Python.', icon: 'siNumpy' },
  { id: 'llm', name: 'Large language models', categories: ['AI and ML'], description: 'Building applications on top of LLMs.', icon: 'sparkles' },
  { id: 'rag', name: 'RAG', categories: ['AI and ML'], description: 'Retrieval-augmented generation: grounding model answers in your own documents.', icon: 'file-search' },
  { id: 'groq', name: 'Groq API', categories: ['AI and ML'], description: 'Hosted inference for open-source LLMs.', icon: 'cpu' },
  { id: 'ollama', name: 'Ollama', categories: ['AI and ML'], description: 'Runs open-source LLMs locally.', icon: 'siOllama' },
  { id: 'claude-code', name: 'Claude Code', categories: ['AI and ML'], description: 'An AI coding agent I use to plan, build and review code from the terminal.', icon: 'siClaudecode' },
  { id: 'chatgpt', name: 'ChatGPT', categories: ['AI and ML'], description: 'A general AI assistant I use for research, drafting and debugging.', icon: 'message-square' },

  { id: 'aws', name: 'AWS', categories: ['Cloud and DevOps'], description: "Amazon's cloud computing platform.", icon: 'cloud' },
  { id: 'ec2', name: 'EC2', categories: ['Cloud and DevOps'], description: 'Resizable virtual servers on AWS.', icon: 'server' },
  { id: 's3', name: 'S3', categories: ['Cloud and DevOps'], description: 'Object storage on AWS.', icon: 'box' },
  { id: 'lambda', name: 'Lambda', categories: ['Cloud and DevOps'], description: 'Runs code on AWS without managing servers.', icon: 'zap' },
  { id: 'cloudwatch', name: 'CloudWatch', categories: ['Cloud and DevOps'], description: 'Monitoring, logs, and metrics for AWS resources.', icon: 'activity' },
  { id: 'docker', name: 'Docker', categories: ['Cloud and DevOps'], description: 'Packages applications into portable containers.', icon: 'siDocker' },
  { id: 'jenkins', name: 'Jenkins', categories: ['Cloud and DevOps'], description: 'An open-source automation server for build and deploy pipelines.', icon: 'siJenkins' },
  { id: 'cicd', name: 'CI/CD', categories: ['Cloud and DevOps'], description: 'Automating build, test, and release on every change.', icon: 'workflow' },

  { id: 'kubernetes', name: 'Kubernetes', categories: ['Cloud and DevOps'], description: 'Orchestrates containers across machines.', icon: 'siKubernetes' },
  { id: 'linux', name: 'Linux', categories: ['Cloud and DevOps'], description: 'The operating system most servers and containers run on.', icon: 'siLinux' },

  { id: 'figma', name: 'Figma', categories: ['Tools and Testing'], description: 'A collaborative interface design tool.', icon: 'siFigma' },
  { id: 'git', name: 'Git', categories: ['Tools and Testing'], description: 'Distributed version control.', icon: 'siGit' },
  { id: 'github', name: 'GitHub', categories: ['Tools and Testing'], description: 'Hosting and collaboration for Git repositories.', icon: 'siGithub' },
  { id: 'jira', name: 'Jira', categories: ['Tools and Testing'], description: 'Issue and project tracking for software teams.', icon: 'siJira' },
  { id: 'notion', name: 'Notion', categories: ['Tools and Testing'], description: 'Docs, notes, and planning in one workspace.', icon: 'siNotion' },
  { id: 'agile', name: 'Agile / Scrum', categories: ['Tools and Testing'], description: 'Iterative delivery in short sprints, with Scrum roles and ceremonies.', icon: 'repeat' },

  { id: 'pytest', name: 'pytest', categories: ['Tools and Testing'], description: 'Unit testing for Python.', icon: 'siPytest' },
  { id: 'playwright', name: 'Playwright', categories: ['Tools and Testing'], description: 'End-to-end browser testing.', icon: 'test-tube' },

  { id: 'leadership', name: 'Leadership', categories: ['Soft Skills and Others'], description: 'Taking ownership of a team goal and keeping people moving toward it.', icon: 'users' },
  { id: 'ui-ux', name: 'UI/UX design (Figma)', categories: ['Soft Skills and Others'], description: 'Designing flows and interfaces in Figma before writing code.', icon: 'pen-tool' },
  { id: 'critical-thinking', name: 'Critical thinking', categories: ['Soft Skills and Others'], description: 'Questioning assumptions and weighing trade-offs before deciding.', icon: 'lightbulb' },
  { id: 'problem-solving', name: 'Problem solving', categories: ['Soft Skills and Others'], description: 'Breaking a messy problem into parts small enough to fix.', icon: 'puzzle' },
  { id: 'communication', name: 'Communication', categories: ['Soft Skills and Others'], description: 'Explaining technical work clearly to technical and non-technical people.', icon: 'message-square' },
  { id: 'teamwork', name: 'Teamwork', categories: ['Soft Skills and Others'], description: 'Working well in small teams, from hackathons to group projects.', icon: 'handshake' },

  // Project-specific, outside the explorer.
  { id: 'ios-dev', name: 'iOS Development', categories: [], description: 'Building native apps for iPhone.', icon: 'siApple' },
  { id: 'gemini', name: 'Gemini API', categories: ['AI and ML'], description: "Google's generative AI API.", icon: 'siGooglegemini' },
  { id: 'google-auth', name: 'Google Authentication', categories: [], description: 'Sign in with a Google account.', icon: 'siGoogle' },
  { id: 'apple-auth', name: 'Apple Authentication', categories: [], description: 'Sign in with Apple.', icon: 'siApple' },
  { id: 'max30102', name: 'MAX30102', categories: ['Embedded and IoT'], description: 'Pulse oximetry and heart-rate sensor module.', icon: 'heart-pulse' },
  { id: 'esp32', name: 'ESP32', categories: ['Embedded and IoT'], description: 'Wi-Fi and Bluetooth capable microcontroller.', icon: 'siEspressif' },
  { id: 'raspberrypi', name: 'Raspberry Pi', categories: ['Embedded and IoT'], description: 'A small single-board computer.', icon: 'siRaspberrypi' },
  { id: 'realtime', name: 'Real-time data processing', categories: [], description: 'Handling readings as they arrive.', icon: 'activity' },
  { id: 'uiux', name: 'UI/UX', categories: [], description: 'Designing how an interface looks and works.', icon: 'pen-tool' },
  { id: 'design-thinking', name: 'Design thinking', categories: [], description: 'A problem-first approach to designing products.', icon: 'lightbulb' },
]

export const techById = Object.fromEntries(tech.map((t) => [t.id, t])) as Record<string, Tech>

export function techName(id: string) {
  return techById[id]?.name ?? id
}
