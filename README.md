# Aayush OS

Aayush Kumar's portfolio, built as a macOS-style desktop in the browser. It has three entry points:

- `/`: the desktop, with windows, dock, Spotlight (Ctrl/Cmd+K) and keyboard shortcuts (Alt+/ lists them).
- `/` below 768px wide: an iOS-style home screen with a floating tab bar.
- `/recruiter`: a plain one-page résumé for quick reading.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (vitest)
npm run build      # typecheck, client build, prerender to dist/
npm run preview    # serve dist/
```

Deploy `dist/` to any static host. It must serve `dist/recruiter/index.html` for `/recruiter`.

## Where the content lives

All text and links are in `src/data/`: `personal.ts`, `experience.ts`, `projects.ts`, `skills.ts`, `achievements.ts`, `certifications.ts` and `site.ts`. Project screenshots are in `public/projects/<id>/`, and the résumé PDF is `public/resume/Aayush-Kumar-Resume.pdf`.

## Still to fill in

- `site.url` in `src/data/site.ts`: the deployed address. Until it is set, the build skips canonical links and `sitemap.xml`.
- `site.contactEndpoint`: a form endpoint (for example Formspree). Until it is set, the contact form opens the visitor's mail app.
- OnePass: not added, because no source describing it was found.
- Certificate images and years, and organisation logos, where they exist.
