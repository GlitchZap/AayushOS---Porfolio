// Runs after `vite build`. Writes the Recruiter View into the HTML so the content
// is in the document for crawlers and visitors without JavaScript:
//   dist/index.html            home page; the summary is hidden once JavaScript runs
//   dist/recruiter/index.html  the Recruiter View itself
// plus robots.txt, and sitemap.xml when site.url is set.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const { render, site, personal, tech } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'prerender.js')).href)

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const app = render()
const abs = (p) => (site.url ? new URL(p, site.url).href : p)
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const sameAs = [personal.contact.linkedin, personal.contact.github].filter(Boolean)
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: personal.name,
  description: site.description,
  image: abs(personal.photo.src),
  knowsAbout: tech.filter((t) => t.categories.length).map((t) => t.name),
  ...(site.url ? { url: site.url } : {}),
  ...(sameAs.length ? { sameAs } : {}),
}

function setMeta(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found in index.html`)
  return html.replace(pattern, (_, start) => start + attr(value))
}

function page({ title, pathname, hideOnceLoaded }) {
  let html = template
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`)
  html = setMeta(html, /(<meta property="og:title" content=")[^"]*/, title)
  html = setMeta(html, /(<meta name="description" content=")[^"]*/, site.description)
  html = setMeta(html, /(<meta property="og:description" content=")[^"]*/, site.description)
  html = setMeta(html, /(<meta property="og:image" content=")[^"]*/, abs('/og-image.jpg'))
  const head = [
    site.url && `<link rel="canonical" href="${attr(abs(pathname))}" />`,
    site.url && `<meta property="og:url" content="${attr(abs(pathname))}" />`,
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean)
  html = html.replace('</head>', `  ${head.join('\n    ')}\n  </head>`)
  const marker = '<div id="root"></div>'
  if (!html.includes(marker)) throw new Error('prerender: empty #root not found in index.html')
  return html.replace(marker, () => `<div id="root">${hideOnceLoaded ? `<div class="ssr-fallback">${app}</div>` : app}</div>`)
}

await writeFile(path.join(dist, 'index.html'), page({ title: site.title, pathname: '/', hideOnceLoaded: true }))
await mkdir(path.join(dist, 'recruiter'), { recursive: true })
await writeFile(
  path.join(dist, 'recruiter', 'index.html'),
  page({ title: `Recruiter View | ${personal.name}`, pathname: '/recruiter', hideOnceLoaded: false }),
)

await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${site.url ? `\nSitemap: ${abs('/sitemap.xml')}\n` : ''}`)
if (site.url) {
  const urls = ['/', '/recruiter'].map((p) => `  <url><loc>${abs(p)}</loc></url>`).join('\n')
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
} else {
  console.warn('prerender: site.url is empty, so canonical links and sitemap.xml were skipped. Set it in src/data/site.ts.')
}
console.log('prerender: wrote dist/index.html, dist/recruiter/index.html, robots.txt')
