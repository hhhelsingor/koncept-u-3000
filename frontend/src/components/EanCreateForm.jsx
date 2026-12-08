import { useState } from 'react'
import { postJson } from '../api'
import SupplierRow from './SupplierRow'

export default function EanCreateForm({ onCreated }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function createEan(event) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const values = new FormData(form)

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const created = await postJson('/api/eans', { ean: values.get('ean') })
      onCreated(created)
      form.reset()
      setNotice(`EAN ${created.ean} er oprettet som kladde.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SupplierRow supplierName="Opret EAN">
      <form className="supplier-decision" onSubmit={createEan}>
        <label>
          EAN-nummer
          <input
            name="ean"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{13}"
            maxLength={13}
            required
            disabled={saving}
          />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? 'Opretter…' : 'Opret EAN'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div role="status">{notice}</div>
    </SupplierRow>
  )
}