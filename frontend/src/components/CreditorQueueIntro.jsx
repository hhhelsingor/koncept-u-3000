import DismissibleHelpBox from './DismissibleHelpBox'

export default function CreditorQueueIntro() {
  return (
    <DismissibleHelpBox
      label="Hjælp til kreditorafklaring"
      storageKey="konteringsadministration.creditor-intro-hidden"
    >
      Her kan du se de leverandører, som robotten har brug for din hjælp til at
      afklare. Vælg en konteringsregel, eller vælg <strong>Ignorér leverandør</strong>{' '}
      for at springe leverandørens fakturaer på dette EAN over. Klik{' '}
      <strong>Bekræft</strong> for at gemme dit valg.
    </DismissibleHelpBox>
  )
}