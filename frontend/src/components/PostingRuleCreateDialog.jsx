import { useState } from 'react'
import { postJson } from '../api'

export default function PostingRuleCreateDialog({ ean, dialogRef, onCreated }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function createRule(event) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const values = new FormData(form)
    const searchTerms = String(values.get('search_terms'))
      .split(';')
      .map((term) => term.trim())
      .filter(Boolean)

    setSaving(true)
    setError('')

    try {
      const saved = await postJson(`/api/eans/${ean}/posting-rules`, {
        rule_name: values.get('rule_name'),
        artskonto: values.get('artskonto'),
        psp_nummer: values.get('psp_nummer'),
        search_terms: searchTerms,
      })

      dialogRef.current.close()
      onCreated(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function resetForm(event) {
    event.currentTarget.querySelector('form').reset()
    setError('')
  }

  return (
    <dialog
      ref={dialogRef}
      className="posting-rule-dialog"
      aria-labelledby={`create-rule-${ean}`}
      onClose={resetForm}
      onCancel={(event) => {
        if (saving) event.preventDefault()
      }}
    >
      <h3 id={`create-rule-${ean}`}>Opret konteringsregel</h3>

      <form className="supplier-decision posting-rule-form" onSubmit={createRule}>
        <label className="posting-rule-wide">
          Regelnavn
          <input name="rule_name" type="text" required disabled={saving} />
        </label>
        <label>
          Artskonto
          <input name="artskonto" type="text" disabled={saving} />
        </label>
        <label>
          PSP-nummer
          <input name="psp_nummer" type="text" disabled={saving} />
        </label>
        <label className="posting-rule-wide">
          Søgetekster
          <input
            name="search_terms"
            type="text"
            placeholder="Adskil med semikolon"
            disabled={saving}
          />
        </label>

        {error && <p className="posting-rule-wide" role="alert">{error}</p>}

        <div className="posting-rule-dialog-actions posting-rule-wide">
          <button type="button" disabled={saving} onClick={() => dialogRef.current.close()}>
            Annuller
          </button>
          <button type="submit" disabled={saving}>
            {saving ? 'Opretter…' : 'Opret regel'}
          </button>
        </div>
      </form>
    </dialog>
  )
}