import { useEffect, useState } from 'react'
import { requestJson } from '../api'
import CreditorQueueIntro from './CreditorQueueIntro'
import SupplierRow from './SupplierRow'
import SupplierDecisionForm from './SupplierDecisionForm'

function loadSupplierGroups(signal) {
  return requestJson('/api/creditors/pending', { signal }).then((suppliers) => {
    const byEan = new Map()

    for (const supplier of suppliers) {
      if (!byEan.has(supplier.ean)) {
        byEan.set(supplier.ean, [])
      }
      byEan.get(supplier.ean).push(supplier)
    }

    return Promise.all(
      Array.from(byEan, ([ean, suppliers]) =>
        requestJson(`/api/eans/${ean}/posting-rules`, { signal }).then((rules) => ({
          ean,
          suppliers,
          rules,
        }))
      )
    )
  })
}

function saveDecision(ean, creditorKey, ruleName) {
  return requestJson('/api/creditors/decision', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ean,
      creditor_key: creditorKey,
      rule_name: ruleName,
    }),
  })
}

export default function CreditorQueue() {
  const [groups, setGroups] = useState(null)
  const [error, setError] = useState('')
  const [notices, setNotices] = useState({})
  const hasPendingSuppliers = groups?.some(({ suppliers }) => suppliers.length > 0)

  useEffect(() => {
    const controller = new AbortController()

    loadSupplierGroups(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setGroups(result)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })

    return () => controller.abort()
  }, [])

  function confirmDecision(ean, supplier, ruleName) {
    return saveDecision(ean, supplier.creditor_key, ruleName).then(() => {
      setGroups((previous) =>
        previous.map((group) => {
          if (group.ean !== ean) return group

          return {
            ...group,
            suppliers: group.suppliers.filter(
              (item) => item.creditor_key !== supplier.creditor_key
            ),
          }
        })
      )

      setNotices((previous) => ({
        ...previous,
        [ean]: {
          id: (previous[ean]?.id ?? 0) + 1,
          message: `Beslutningen for ${supplier.creditor_name} er gemt.`,
        },
      }))
    })
  }

  return (
    <>
      {hasPendingSuppliers && <CreditorQueueIntro />}
      {error && <p role="alert">{error}</p>}
      {!error && groups === null && <p>Henter leverandører…</p>}
      {groups?.length === 0 && <p>Ingen leverandører afventer afklaring.</p>}

      {groups?.map(({ ean, suppliers, rules }) => (
        <section key={ean} aria-labelledby={`ean-${ean}`}>
          <div className="creditor-group-heading">
            <h2 id={`ean-${ean}`}>EAN {ean}</h2>
            <div className="creditor-group-status" role="status">
              {notices[ean] && (
                <span key={notices[ean].id}>{notices[ean].message}</span>
              )}
            </div>
          </div>

          {suppliers.length === 0 && <p>Ingen leverandører afventer afklaring.</p>}

          {suppliers.map((supplier) => (
            <SupplierRow
              key={supplier.creditor_key}
              supplierName={supplier.creditor_name}
            >
              <SupplierDecisionForm
                rules={rules}
                onConfirm={(ruleName) => confirmDecision(ean, supplier, ruleName)}
              />
            </SupplierRow>
          ))}
        </section>
      ))}
    </>
  )
}