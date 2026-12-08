import { useEffect, useRef, useState } from 'react'
import { requestJson } from '../api'
import PostingRuleCreateDialog from './PostingRuleCreateDialog'

export default function PostingRules({ ean, onNotice }) {
  const dialogRef = useRef(null)
  const [rules, setRules] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [removeError, setRemoveError] = useState('')
  const [removing, setRemoving] = useState(null)

  const rulesUrl = `/api/eans/${ean}/posting-rules`

  useEffect(() => {
    const controller = new AbortController()

    requestJson(`/api/eans/${ean}/posting-rule-details`, {
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) setRules(result)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setLoadError(err.message)
      })

    return () => controller.abort()
  }, [ean])

  function openDialog() {
    setRemoveError('')
    onNotice('')
    dialogRef.current.showModal()
  }

  function addRule(saved) {
    setRules((previous) =>
      [...previous, saved].sort((a, b) =>
        a.rule_name.localeCompare(b.rule_name, 'da')
      )
    )
    onNotice(`Konteringsreglen ${saved.rule_name} er oprettet.`)
  }

  async function removeRule(ruleName) {
    if (removing !== null) return
    if (!window.confirm(`Fjern konteringsreglen “${ruleName}” fra EAN ${ean}?`)) {
      return
    }

    setRemoving(ruleName)
    setRemoveError('')
    onNotice('')

    try {
      const query = new URLSearchParams({ rule_name: ruleName })
      await requestJson(`${rulesUrl}?${query}`, { method: 'DELETE' })

      setRules((previous) => previous.filter((rule) => rule.rule_name !== ruleName))
      onNotice(`Konteringsreglen ${ruleName} er fjernet.`)
    } catch (err) {
      setRemoveError(err.message)
    } finally {
      setRemoving(null)
    }
  }

  return (
    <section className="ean-posting-rules" aria-labelledby={`rules-${ean}`}>
      <div className="posting-rules-heading">
        <h3 id={`rules-${ean}`}>Konteringsregler</h3>
      </div>

      {loadError && <p role="alert">{loadError}</p>}
      {!loadError && rules === null && <p>Henter konteringsregler…</p>}

      {rules !== null && (
        <div className="posting-rule-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Regelnavn</th>
                <th scope="col">Artskonto</th>
                <th scope="col">PSP-nummer</th>
                <td>
                  <div className="supplier-decision">
                    <button
                      type="button"
                      aria-label="Opret konteringsregel"
                      disabled={removing !== null}
                      onClick={openDialog}
                    >
                      Opret
                    </button>
                  </div>
                </td>
              </tr>
            </thead>
            <tbody>
              {rules.length === 0 && (
                <tr>
                  <td colSpan={3}>Ingen konteringsregler oprettet.</td>
                  <td />
                </tr>
              )}
              {rules.map((rule) => (
                <tr key={rule.rule_name}>
                  <th scope="row">{rule.rule_name}</th>
                  <td>{rule.artskonto || '–'}</td>
                  <td>{rule.psp_nummer || '–'}</td>
                  <td>
                    <div className="supplier-decision">
                      <button
                        type="button"
                        aria-label={`Fjern ${rule.rule_name}`}
                        disabled={removing !== null}
                        onClick={() => removeRule(rule.rule_name)}
                      >
                        {removing === rule.rule_name ? 'Fjerner…' : 'Fjern'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {removeError && <p role="alert">{removeError}</p>}

      <PostingRuleCreateDialog
        ean={ean}
        dialogRef={dialogRef}
        onCreated={addRule}
      />
    </section>
  )
}