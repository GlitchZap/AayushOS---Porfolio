import { lazy, Suspense } from 'react'
import { SettingsProvider } from './os/settings'
import { usePath } from './hooks/useSystem'
import { useMediaQuery } from './hooks/useMediaQuery'

const Desktop = lazy(() => import('./components/desktop/Desktop'))
const MobileShell = lazy(() => import('./components/mobile/MobileShell'))
const RecruiterView = lazy(() => import('./components/recruiter/RecruiterView'))

/** Three surfaces over one data layer: /recruiter, the phone shell, and the desktop. */
export default function App() {
  const path = usePath()
  const phone = useMediaQuery('(max-width: 767px)')
  const recruiter = path.replace(/\/+$/, '') === '/recruiter'
  return (
    <SettingsProvider>
      <Suspense fallback={null}>{recruiter ? <RecruiterView /> : phone ? <MobileShell /> : <Desktop />}</Suspense>
    </SettingsProvider>
  )
}
