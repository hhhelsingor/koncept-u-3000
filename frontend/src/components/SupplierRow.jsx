import './SupplierRow.css'

export default function SupplierRow({ supplierName, children }) {
  return (
    <details className="supplier-row" name="supplier-review">
      <summary>{supplierName}</summary>
      <div className="supplier-row__body">{children}</div>
    </details>
  )
}