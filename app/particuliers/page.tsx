import type { Metadata } from 'next'
import LandingPage from '@/components/landing/landing-page'
import { getLandingFormations } from '@/lib/landing-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Particuliers — MIA Académie',
  description:
    'Formations certifiantes pour les particuliers : salariés, demandeurs d’emploi et personnes en reconversion. Financements et accompagnement personnalisé.',
  alternates: { canonical: '/particuliers' },
}

export default async function ParticuliersPage() {
  const formations = await getLandingFormations()
  return <LandingPage space="particuliers" formations={formations} />
}
