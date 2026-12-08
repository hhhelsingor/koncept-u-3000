import DismissibleHelpBox from './DismissibleHelpBox'

export default function EanAdministrationIntro() {
  return (
    <DismissibleHelpBox
      label="Hjælp til EAN-administration"
      storageKey="konteringsadministration.ean-intro-hidden"
    >
      Her kan du oprette EAN-numre og tilføje konteringsregler.
      Et nyt EAN starter som <strong>Kladde</strong>. Vælg{' '}
      <strong>Aktiver EAN</strong>, når reglerne er klar. Så tager robotten
      EAN-nummeret med ved næste kørsel. Du kan sætte behandlingen på pause med{' '}
      <strong>Deaktiver EAN</strong>.
    </DismissibleHelpBox>
  )
}