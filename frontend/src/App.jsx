import { useEffect, useState } from 'react'
import { requestJson } from './api'
import AccountMenu from './components/AccountMenu'
import CreditorQueue from './components/CreditorQueue'
import EanAdministration from './components/EanAdministration'
import './App.css'

function selectedViewFromUrl() {
  switch (window.location.hash) {
    case '#ean-administration':
      return 'eans'
    case '#kreditorafklaring':
      return 'creditors'
    default:
      return null
  }
}

export default function App() {
  const [selectedView, setSelectedView] = useState(selectedViewFromUrl)
  const [defaultView, setDefaultView] = useState(null)
  const view = selectedView ?? defaultView

  useEffect(() => {
    function handleViewChange() {
      setSelectedView(selectedViewFromUrl())
    }

    window.addEventListener('hashchange', handleViewChange)
    return () => window.removeEventListener('hashchange', handleViewChange)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    requestJson('/api/me', { signal: controller.signal })
      .then((profile) => {
        if (!controller.signal.aborted) {
          setDefaultView(profile.has_eans === false ? 'eans' : 'creditors')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setDefaultView('creditors')
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      <header>
        <h1>Konteringsadministration</h1>
        <div className="app-header-actions">
          <nav className="app-nav" aria-label="Hovedmenu">
            <a
              href="#kreditorafklaring"
              aria-current={view === 'creditors' ? 'page' : undefined}
            >
              Kreditorafklaring
            </a>
            <a
              href="#ean-administration"
              aria-current={view === 'eans' ? 'page' : undefined}
            >
              EAN-administration
            </a>
          </nav>
          <AccountMenu />
        </div>
      </header>

      <main>
        {view === null && <p>Henter brugerprofil…</p>}
        {view === 'eans' && <EanAdministration />}
        {view === 'creditors' && <CreditorQueue />}
      </main>
    </>
  )
}