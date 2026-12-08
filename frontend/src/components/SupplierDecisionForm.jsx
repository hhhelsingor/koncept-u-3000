import { useState } from 'react'
import './SupplierDecisionForm.css'

export default function SupplierDecisionForm({ rules, onConfirm }) {
  // undefined means no selection, null means ignore.
  const [choice, setChoice] = useState(undefined)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function choose(value) {
    setChoice(value)
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (choice === undefined || saving) return

    setSaving(true)
    setError('')

    onConfirm(choice).catch((err) => {
      setError(err.message)
      setSaving(false)
    })
  }

  return (
    <form className="supplier-decision" onSubmit={handleSubmit}>
      <label>
        Konteringsregel
        <select
          value={choice ?? ''}
          disabled={saving}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="" disabled>Vælg konteringsregel…</option>
          {rules.map((rule) => (
            <option key={rule} value={rule}>{rule}</option>
          ))}
        </select>
      </label>

      <button
        type="button"
        aria-pressed={choice === null}
        disabled={saving}
        onClick={() => choose(null)}
      >
        Ignorér leverandør
      </button>

      {choice !== undefined && (
        <div className="supplier-decision__confirmation">
          <p>
            {choice === null
              ? 'Leverandøren ignoreres for dette EAN.'
              : `Leverandøren knyttes til ${choice} for dette EAN.`}
          </p>
          <button type="submit" disabled={saving}>
            {saving ? 'Gemmer…' : 'Bekræft'}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </form>
  )
}