import { db } from '@/lib/db'
import type { FormationType } from '@prisma/client'
import type { LandingFormation } from '@/components/landing/landing-page'

/** Dernières formations publiées, affichées sur les pages Particuliers et Entreprises. */
export async function getLandingFormations(): Promise<LandingFormation[]> {
  let rawFormations
  try {
    rawFormations = await db.formation.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      take: 8,
    })
  } catch (error) {
    // La page reste affichée (catalogue « bientôt disponible ») si la base est injoignable
    console.error('[landing] formations indisponibles', error)
    return []
  }

  return rawFormations.map((f) => ({
    id: f.id,
    title: f.title,
    description: f.description,
    categoryName: '',
    type: f.type as FormationType,
    price: f.price,
    duration: f.duration,
    thumbnail: f.thumbnail,
    enrollmentCount: 0,
    moduleCount: 0,
  }))
}
