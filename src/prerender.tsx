// Server entry used only at build time by scripts/prerender.mjs.
import { renderToString } from 'react-dom/server'
import { SettingsProvider } from './os/settings'
import RecruiterView from './components/recruiter/RecruiterView'

export { site } from './data/site'
export { personal } from './data/personal'
export { tech } from './data/skills'

export function render() {
  return renderToString(
    <SettingsProvider>
      <RecruiterView />
    </SettingsProvider>,
  )
}
