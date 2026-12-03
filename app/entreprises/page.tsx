import type { Metadata } from 'next'
import LandingPage from '@/components/landing/landing-page'
import { getLandingFormations } from '@/lib/landing-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Entreprises — MIA Académie',
  description:
    'Formations sur mesure pour vos équipes, en présentiel ou à distance. Prise en charge OPCO possible, devis rapide.',
  alternates: { canonical: '/entreprises' },
}

export default async function EntreprisesPage() {
  const formations = await getLandingFormations()
  return <LandingPage space="entreprises" formations={formations} />
}
