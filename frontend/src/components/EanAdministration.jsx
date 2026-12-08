import { useEffect, useState } from 'react'
import { requestJson } from '../api'
import EanAdministrationIntro from './EanAdministrationIntro'
import EanCreateForm from './EanCreateForm'
import EanStatusRow from './EanStatusRow'
import './EanAdministration.css'

export default function EanAdministration() {
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    requestJson('/api/eans', { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setEntries(result)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })

    return () => controller.abort()
  }, [])

  function addEntry(created) {
    setEntries((previous) =>
      [...previous, created].sort((a, b) => a.ean.localeCompare(b.ean))
    )
  }

  function updateEntry(updated) {
    setEntries((previous) =>
      previous.map((entry) =>
        entry.ean === updated.ean ? { ...entry, status: updated.status } : entry
      )
    )
  }

  return (
    <>
      <EanAdministrationIntro />

      <section aria-labelledby="ean-administration">
        <h2 id="ean-administration">EAN-administration</h2>

        {error && <p role="alert">{error}</p>}
        {!error && entries === null && <p>Henter EAN-numre…</p>}

        {entries !== null && (
          <>
            <EanCreateForm onCreated={addEntry} />
            {entries.length === 0 && <p>Ingen EAN-numre oprettet.</p>}
            {entries.map((entry) => (
              <EanStatusRow key={entry.ean} entry={entry} onSaved={updateEntry} />
            ))}
          </>
        )}
      </section>
    </>
  )
}