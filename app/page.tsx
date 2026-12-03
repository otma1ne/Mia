import LandingPage from '@/components/landing/landing-page'
import WaitlistForm from '@/components/landing/waitlist-form'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  if (process.env.COMING_SOON === 'true') {
    return (
      <main
        className="min-h-dvh flex flex-col items-center justify-center px-4 py-16 gap-10"
        style={{ background: 'var(--mia-near-black)' }}
      >
        {/* Heading */}
        <div className="text-center max-w-md">
          <span
            className="inline-block mb-4 px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase"
            style={{
              background: 'rgba(107,43,217,0.18)',
              color: 'var(--mia-purple-soft)',
              border: '1px solid rgba(107,43,217,0.3)',
            }}
          >
            Bientôt disponible
          </span>

          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            La plateforme de formation
            <br />
            <span style={{ color: 'var(--mia-purple-soft)' }}>
              MIA Académie
            </span>
          </h1>

          <p
            className="text-base leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.5)' }}
          >
            Nous préparons quelque chose d&apos;exceptionnel. Rejoins la liste
            d&apos;attente pour être parmi les premiers à accéder à la plateforme.
          </p>
        </div>

        <WaitlistForm />
      </main>
    )
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'MIA Académie',
    url: 'https://mia-academie.com',
    logo: 'https://mia-academie.com/og-image.jpg',
    email: 'contact@mia-academie.com',
    description:
      'Centre de formation professionnelle à Paris proposant des formations certifiées en développement web, data science, design et marketing digital.',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LandingPage space="accueil" formations={[]} />
    </>
  )
}