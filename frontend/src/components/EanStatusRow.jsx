import { useState } from 'react'
import { requestJson } from '../api'
import PostingRules from './PostingRules'
import SupplierRow from './SupplierRow'

const lifecycle = {
  draft: {
    label: 'Kladde',
    action: 'activate',
    button: 'Aktiver EAN',
  },
  active: {
    label: 'Aktiv',
    action: 'deactivate',
    button: 'Deaktiver EAN',
    notice: 'EAN’et er nu aktivt.',
  },
  inactive: {
    label: 'Inaktiv',
    action: 'reactivate',
    button: 'Genaktiver EAN',
    notice: 'EAN’et er nu inaktivt.',
  },
}

export default function EanStatusRow({ entry, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const { label, action, button } = lifecycle[entry.status]

  async function changeStatus(event) {
    event.preventDefault()
    if (saving) return

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const updated = await requestJson(`/api/eans/${entry.ean}/status/${action}`, {
        method: 'POST',
      })
      onSaved(updated)
      setNotice(lifecycle[updated.status].notice)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function showRuleNotice(message) {
    setError('')
    setNotice(message)
  }

  return (
    <SupplierRow supplierName={`${entry.ean} · ${label}`}>
      <PostingRules ean={entry.ean} onNotice={showRuleNotice} />

      <footer className="ean-card-footer">
        {error ? <p role="alert">{error}</p> : <p role="status">{notice}</p>}
        <form className="supplier-decision" onSubmit={changeStatus}>
          <button
            className={action === 'deactivate' ? 'ean-deactivate' : undefined}
            type="submit"
            disabled={saving}
          >
            {saving ? 'Gemmer…' : button}
          </button>
        </form>
      </footer>
    </SupplierRow>
  )
}