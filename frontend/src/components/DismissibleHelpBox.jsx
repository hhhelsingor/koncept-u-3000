import { useState } from 'react'
import './CreditorQueueIntro.css'

export default function DismissibleHelpBox({ label, storageKey, children }) {
  const [visible, setVisible] = useState(() => {
    try {
      return window.localStorage.getItem(storageKey) !== 'true'
    } catch {
      return true
    }
  })

  function dismissPermanently() {
    try {
      window.localStorage.setItem(storageKey, 'true')
    } catch {
      // If storage is unavailable, dismiss for this visit.
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <aside className="creditor-queue-help" aria-label={label}>
      <p className="creditor-queue-intro">{children}</p>

      <div className="creditor-queue-help-actions">
        <button type="button" onClick={() => setVisible(false)}>
          Luk
        </button>
        <button type="button" onClick={dismissPermanently}>
          Vis ikke igen
        </button>
      </div>
    </aside>
  )
}