'use client'

import './landing.css'
import { useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logoSrc      from '@/public/logo.png'
import logoLightSrc from '@/public/logo-light.png'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  ArrowRight, MapPin, Phone, Mail, Clock,
  CheckCircle2, BookOpen,
  Menu, X, User, Building2,
} from 'lucide-react'
import WaitlistForm from '@/components/landing/waitlist-form'
import SpaceSwitch from '@/components/layout/space-switch'
import { FOOTER_COLS } from '@/components/landing/footer-links'
import QualiopiBadge from '@/components/layout/qualiopi-badge'

gsap.registerPlugin(ScrollTrigger)

export interface LandingCategory {
  name: string
  description: string
  count: number
}

export interface LandingFormation {
  id: string
  title: string
  description: string
  categoryName: string
  type: 'PRESENTIAL' | 'REMOTE_LIVE' | 'REMOTE_ASYNC'
  price: number | null
  duration: number | null
  thumbnail: string | null
  enrollmentCount: number
  moduleCount: number
}

const FORMATION_TYPE_LABELS: Record<string, string> = {
  PRESENTIAL:   'Présentiel',
  REMOTE_LIVE:  'En ligne (Live)',
  REMOTE_ASYNC: 'En ligne (Async)',
}


const PILLARS = [
  {
    n: '01',
    title: 'Formateurs experts & certifiés',
    desc: 'Nos formateurs sont des professionnels actifs, certifiés et reconnus. Ils apportent une expertise terrain directement applicable en entreprise.',
  },
  {
    n: '02',
    title: 'Programmes certifiants reconnus',
    desc: "Nos programmes sont reconnus par les organismes officiels. Vos certifications ouvrent des portes sur le marché du travail.",
  },
  {
    n: '03',
    title: "Accompagnement jusqu'à l'emploi",
    desc: "Nous accompagnons chaque apprenant jusqu'à l'insertion professionnelle.",
  },
]

const PILLARS_ENTREPRISES = [
  PILLARS[0],
  {
    n: '02',
    title: 'Des programmes adaptés à votre activité',
    desc: 'Nous partons de vos enjeux métier pour proposer un parcours directement utile à vos collaborateurs.',
  },
  {
    n: '03',
    title: 'Un interlocuteur dédié',
    desc: 'Un conseiller suit votre projet, de la définition du besoin jusqu’au bilan de fin de formation.',
  },
]

const CERTS = ['Qualiopi', 'RNCP', 'OPCO', 'Microsoft', 'AWS']

export type LandingSpace = 'accueil' | 'particuliers' | 'entreprises'

const FINANCEMENTS: Record<LandingSpace, { n: string; title: string; detail: string }[]> = {
  accueil: [
    { n: '01', title: 'OPCO / Employeur', detail: 'Prise en charge possible' },
    { n: '02', title: 'France Travail',   detail: 'AIF disponible'          },
    { n: '03', title: 'Autofinancement',  detail: 'Paiement en 3×'          },
  ],
  particuliers: [
    { n: '01', title: 'France Travail',   detail: 'AIF disponible pour les demandeurs d’emploi' },
    { n: '02', title: 'Votre employeur',  detail: 'Prise en charge possible via le plan de formation' },
    { n: '03', title: 'Autofinancement',  detail: 'Paiement en 3×' },
  ],
  entreprises: [
    { n: '01', title: 'OPCO',                         detail: 'Prise en charge possible selon votre branche' },
    { n: '02', title: 'Plan de développement des compétences', detail: 'Budget formation de l’entreprise' },
    { n: '03', title: 'Financement direct',           detail: 'Facturation à l’entreprise' },
  ],
}

const NAV_LINKS: Record<LandingSpace, [string, string][]> = {
  accueil: [
    ['#espaces',  'Nos offres'   ],
    ['#about',    'Qui sommes-nous' ],
    ['#pourquoi', 'Pourquoi MIA' ],
    ['#contact',  'Contact'      ],
  ],
  particuliers: [
    ['#formations',   'Formations'   ],
    ['#pourquoi',     'Pourquoi MIA' ],
    ['#financements', 'Financements' ],
    ['#contact',      'Contact'      ],
  ],
  entreprises: [
    ['#offre',        'Notre offre'  ],
    ['#formations',   'Formations'   ],
    ['#financements', 'Financements' ],
    ['#contact',      'Contact'      ],
  ],
}

const ENTREPRISE_OFFRE = [
  {
    n: '01',
    title: 'Formations sur mesure',
    desc: 'Nous construisons le programme avec vous, à partir des besoins réels de vos équipes et de vos objectifs.',
  },
  {
    n: '02',
    title: 'Dans vos locaux ou à distance',
    desc: 'Sessions en présentiel dans votre entreprise, dans nos locaux, ou en classe virtuelle selon vos contraintes.',
  },
  {
    n: '03',
    title: 'Suivi et évaluation',
    desc: 'Évaluation des acquis, bilans de fin de formation et documents administratifs pour votre OPCO.',
  },
]

const HERO: Record<LandingSpace, { badge: string; badgeShort: string; line1: string[]; line2: string[]; sub: string }> = {
  accueil: {
    badge: 'Formateurs actifs en entreprise, certifiés RNCP',
    badgeShort: 'Certifiés RNCP',
    line1: ['Développez', 'vos', 'compétences.'],
    line2: ['Façonnez', 'votre', 'avenir.'],
    sub: 'MIA Académie forme les particuliers et les équipes en entreprise grâce à des programmes certifiés et des formateurs experts du terrain.',
  },
  particuliers: {
    badge: 'Formations certifiantes pour les particuliers',
    badgeShort: 'Particuliers',
    line1: ['Développez', 'vos', 'compétences.'],
    line2: ['Façonnez', 'votre', 'avenir.'],
    sub: 'Salarié, demandeur d’emploi ou en reconversion : MIA Académie vous accompagne dans votre projet grâce à des programmes certifiés et des formateurs experts du terrain.',
  },
  entreprises: {
    badge: 'Formations pour les entreprises',
    badgeShort: 'Entreprises',
    line1: ['Formez', 'vos', 'équipes.'],
    line2: ['Faites', 'grandir', 'votre entreprise.'],
    sub: 'MIA Académie conçoit des formations adaptées à vos équipes, en présentiel ou à distance, avec des formateurs experts du terrain.',
  },
}


const SPACE_CARDS = [
  {
    href: '/particuliers',
    label: 'Particuliers',
    title: 'Je me forme',
    desc: 'Salarié, demandeur d’emploi ou en reconversion : trouvez la formation qui vous correspond.',
    cta: 'Espace Particuliers',
    Icon: User,
  },
  {
    href: '/entreprises',
    label: 'Entreprises',
    title: 'Je forme mes équipes',
    desc: 'Formations sur mesure pour vos collaborateurs, en présentiel ou à distance.',
    cta: 'Espace Entreprises',
    Icon: Building2,
  },
] as const

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span className="section-label">{children}</span>
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function LandingPage({
  formations,
  space = 'accueil',
}: {
  formations: LandingFormation[]
  categories?: LandingCategory[]
  space?: LandingSpace
}) {
  const navLinks = NAV_LINKS[space]
  const hero = HERO[space]
  const rafRef   = useRef<((time: number) => void) | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useLayoutEffect(() => {
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 })
    lenisRef.current = lenis
    const rafFn = (time: number) => lenis.raf(time * 1000)
    rafRef.current = rafFn
    lenis.on('scroll', (e: { scroll: number }) => {
      ScrollTrigger.update()
      const nav = document.getElementById('site-nav')
      if (nav) nav.classList.toggle('nav--visible', e.scroll > 80)
    })
    gsap.ticker.add(rafFn)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      const isBackNav = window.scrollY > 50

      if (!isBackNav) {
        const show = { opacity: 1, y: 0 }
        gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.7 } })
          .fromTo('#hero-badge',     { y: 18,  opacity: 0 }, { ...show, duration: 0.5 })
          .fromTo('.hero-word',      { y: 72,  opacity: 0 }, { ...show, stagger: 0.08, duration: 0.8 }, '-=0.3')
          .fromTo('#hero-sub',       { y: 22,  opacity: 0 }, { ...show, duration: 0.55 }, '<0.2')
          .fromTo('#hero-ctas > *', { y: 14,  opacity: 0 }, { ...show, stagger: 0.1,  duration: 0.45 }, '<0.2')
      } else {
        // Back-navigation: hero already scrolled past — reveal everything immediately
        gsap.set('#hero-badge, .hero-word, #hero-sub, #hero-ctas > *', { opacity: 1, y: 0 })
      }

      ScrollTrigger.batch('.f-card', {
        start: 'top 88%', once: true, interval: 0.08,
        onEnter: (els) => gsap.fromTo(els,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' },
        ),
      })

      document.querySelectorAll<HTMLElement>('.pillar-row').forEach((el, i) => {
        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 82%', once: true, refreshPriority: -i } },
        )
      })


      document.querySelectorAll<HTMLElement>('.reveal-up').forEach((el, i) => {
        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%', once: true, refreshPriority: -i } },
        )
      })

      gsap.fromTo('#cta-inner',
        { y: 40, scale: 0.97 },
        { y: 0, scale: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '#cta', start: 'top 85%', once: true } },
      )
    })

    return () => {
      if (rafRef.current) gsap.ticker.remove(rafRef.current)
      lenis.destroy()
      ctx.revert()
    }
  }, [])

  const scrollTo = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    lenisRef.current?.scrollTo(href)
  }

  return (
    <div className="relative overflow-x-clip" style={{ background: 'var(--surface)', color: 'var(--text-body)' }}>

      {/* ══ NAV — transparent over hero, white glass slides in on scroll ════ */}
      <nav id="site-nav" className="nav-glass">
        <div className="nav-bg" aria-hidden="true" />
        <div className="nav-content mx-auto max-w-[1200px] px-8 py-5 grid items-center">

          {/* Logo — light version shown over dark hero, dark on scroll */}
          <Link href="/" className="shrink-0 justify-self-start">
            <div className="logo-wrap" style={{ width: 140, height: 36, position: 'relative' }}>
              <Image src={logoLightSrc} alt="MIA Académie" fill sizes="140px"
                     className="object-contain logo-light" priority />
              <Image src={logoLightSrc} alt="" fill sizes="140px"
                     className="object-contain logo-dark" aria-hidden />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-5">
            <SpaceSwitch space={space === 'accueil' ? undefined : space} />
            {navLinks.map(([href, label]) => (
              <a key={href} href={href}
                 onClick={scrollTo(href)}
                 className="nav-link text-[14px] font-medium">
                {label}
              </a>
            ))}
          </div>

          {/* Col 3 — CTA on desktop, hamburger on mobile (single grid cell) */}
          <div className="flex items-center justify-self-end">
            <Link href="/login"
                  className="nav-btn-primary hidden lg:inline-flex items-center gap-2 text-[14px] font-semibold px-5 py-2.5 rounded-[32px] hover:-translate-y-px transition-transform">
              Mon espace <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              className="lg:hidden nav-hamburger p-2 rounded-lg"
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile side-menu ────────────────────────────────────────────── */}
      {/* Dim overlay */}
      <div
        className={`nav-side-overlay${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      {/* Slide-in panel */}
      <div
        className={`nav-side-panel${menuOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
      >
        <div className="nav-side-header">
          <Image src={logoSrc} alt="MIA Académie" width={140} height={36} className="h-8 w-auto object-contain" />
          <button type="button" className="nav-side-close" onClick={() => setMenuOpen(false)} aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="nav-side-switch"><SpaceSwitch space={space === 'accueil' ? undefined : space} onNavigate={() => setMenuOpen(false)} /></div>
        <nav className="nav-side-links">
          {navLinks.map(([href, label]) => (
            <a key={href} href={href}
               onClick={(e) => { scrollTo(href)(e); setMenuOpen(false) }}
               className="nav-side-link">
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-side-cta-wrap">
          <Link href="/login" className="nav-side-cta" onClick={() => setMenuOpen(false)}>
            Mon espace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ══ HERO — dark centered, full-width ════════════════════════════════ */}
      <section id="hero"
               className="relative overflow-hidden text-center px-6 sm:px-8 pt-32 sm:pt-44 pb-16 sm:pb-28"
               style={{ background: 'var(--mia-near-black)', color: '#fff' }}>
        {/* Purple radial glow — top center */}
        <div className="absolute pointer-events-none"
             style={{
               top: -240, left: '50%', transform: 'translateX(-50%)',
               width: 900, height: 780,
               background: 'radial-gradient(ellipse at 50% 20%, rgba(107,43,217,0.6) 0%, rgba(107,43,217,0.18) 45%, transparent 70%)',
             }} />
        {/* Warm glow — bottom right */}
        <div className="absolute pointer-events-none"
             style={{
               bottom: -100, right: -60,
               width: 340, height: 340,
               background: 'radial-gradient(ellipse at center, rgba(255,119,89,0.22) 0%, transparent 70%)',
             }} />

        <div className="relative mx-auto max-w-[820px]">
          {/* Badge */}
          <div id="hero-badge" className="inline-flex items-center gap-2 px-1.5 py-1.5 rounded-full mb-8"
               style={{ border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.06)' }}>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                  style={{ background: 'var(--mia-purple)' }}>
              {space === 'entreprises' ? 'ENTREPRISES' : space === 'particuliers' ? 'PARTICULIERS' : 'EXPERT'}
            </span>
            <span className="text-[13px] pr-1.5" style={{ color: 'rgba(255,255,255,0.65)' }}>
              <span className="sm:hidden">{hero.badgeShort}</span>
              <span className="hidden sm:inline">{hero.badge}</span>
            </span>
          </div>

          {/* H1 */}
          <h1 className="font-heading leading-[1.06] tracking-[-0.03em] mb-6"
              style={{ fontSize: 'clamp(44px, 6.5vw, 92px)', fontWeight: 400 }}>
            {hero.line1.map((w, i) => (
              <span key={`l1-${i}`} className="hero-word-wrap">
                <span className="hero-word text-white">{w}{i < hero.line1.length - 1 ? '\u00a0' : ''}</span>
              </span>
            ))}
            <br />
            {hero.line2.map((w, i) => (
              <span key={`l2-${i}`} className="hero-word-wrap">
                <span className="hero-word" style={{ color: 'var(--mia-violet)' }}>
                  {w}{i < hero.line2.length - 1 ? '\u00a0' : ''}
                </span>
              </span>
            ))}
          </h1>

          {/* Subtitle */}
          <p id="hero-sub"
             className="text-[17px] leading-[1.75] mb-10 mx-auto max-w-[520px]"
             style={{ color: 'rgba(255,255,255,0.55)' }}>
            {hero.sub}
          </p>

          {/* Accueil : choix de l'espace — Particuliers : liste d'attente — Entreprises : devis */}
          <div id="hero-ctas" className="mb-16">
            {space === 'accueil' && (
              <div id="espaces" className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-[720px] mx-auto">
                {SPACE_CARDS.map(({ href, label, title, desc, cta, Icon }) => (
                  <Link key={href} href={href} className="space-card group">
                    <span className="space-card-icon"><Icon className="w-5 h-5" /></span>
                    <span className="space-card-label">{label}</span>
                    <span className="space-card-title">{title}</span>
                    <span className="space-card-desc">{desc}</span>
                    <span className="space-card-cta">
                      {cta} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
            {space === 'particuliers' && <WaitlistForm />}
            {space === 'entreprises' && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/demande-formation"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[32px] text-[15px] font-semibold text-white transition-transform hover:-translate-y-px"
                      style={{ background: 'var(--mia-purple)' }}>
                  Demander un devis <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/planifier"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[32px] text-[15px] font-semibold transition-transform hover:-translate-y-px"
                      style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}>
                  Planifier un échange
                </Link>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ══ FORMATIONS — 3-col card grid ══════════════════════════════════════ */}
      {/* ══ OFFRE ENTREPRISES ═════════════════════════════════════════════════ */}
      {space === 'entreprises' && (
        <section id="offre" className="relative py-28">
          <div className="mx-auto max-w-[1200px] px-8">
            <SectionLabel>Notre offre entreprises</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-6 max-w-[640px]"
                style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Des formations pensées pour vos équipes
            </h2>
            <p className="text-[15px] leading-[1.82] mb-14 max-w-[620px]" style={{ color: 'var(--text-muted)' }}>
              Montée en compétences d’un service, intégration de nouveaux collaborateurs ou
              accompagnement d’un projet de transformation : nous construisons avec vous la formation adaptée.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ENTREPRISE_OFFRE.map((o) => (
                <div key={o.n} className="reveal-up rounded-[20px] p-8"
                     style={{ background: 'var(--surface-muted)', border: '1px solid var(--border-default)' }}>
                  <div className="text-[11px] font-bold tracking-[0.08em] mb-4" style={{ color: 'var(--text-accent)' }}>{o.n}</div>
                  <p className="text-[19px] font-semibold tracking-[-0.02em] mb-3" style={{ color: 'var(--text-strong)' }}>{o.title}</p>
                  <p className="text-[14px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>{o.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link href="/demande-formation"
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                    style={{ background: 'var(--mia-purple)' }}>
                Demander un devis <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {space !== 'accueil' && (<>
      <section id="formations" className="py-24" style={{ background: 'var(--surface)' }}>
        <div className="mx-auto max-w-[1200px] px-8">
          <div className="flex items-end justify-between mb-12 flex-wrap gap-6">
            <div>
              <SectionLabel>Catalogue</SectionLabel>
              <h2 className="font-heading leading-[1.1] tracking-[-0.025em]"
                  style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: 'var(--text-strong)', fontWeight: 400 }}>
                {space === 'entreprises' ? 'Formations pour vos équipes' : 'Nos formations'}
              </h2>
            </div>
            {formations.length > 0 && (
              <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {formations.length} formation{formations.length !== 1 ? 's' : ''} disponible{formations.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {formations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center"
                 style={{ color: 'var(--text-muted)' }}>
              <BookOpen className="w-12 h-12 opacity-30" />
              <p className="text-[15px]">Notre catalogue de formations arrive bientôt.</p>
              <p className="text-[13px] opacity-70">Rejoins la liste d&apos;attente pour être notifié en premier.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {formations.map((f) => (
                <div key={f.id}
                     className="f-card rounded-[16px] overflow-hidden border"
                     style={{ borderColor: 'var(--border-default)', background: 'var(--surface-card)' }}
                     onMouseEnter={e => {
                       const el = e.currentTarget as HTMLElement
                       el.style.transform = 'translateY(-3px)'
                       el.style.borderColor = 'var(--mia-purple)'
                       el.style.boxShadow = 'var(--shadow-md)'
                     }}
                     onMouseLeave={e => {
                       const el = e.currentTarget as HTMLElement
                       el.style.transform = 'none'
                       el.style.borderColor = 'var(--border-default)'
                       el.style.boxShadow = 'none'
                     }}>
                  {/* Media */}
                  <div className="h-32 relative flex items-center justify-center"
                       style={{ background: 'radial-gradient(120% 120% at 80% 0%, var(--mia-violet) 0%, var(--mia-near-black) 100%)' }}>
                    {f.thumbnail
                      ? (
                        <Image
                          src={f.thumbnail}
                          alt={f.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      )
                      : <BookOpen className="w-10 h-10 text-white/30" />
                    }
                    <div className="absolute top-3 left-3">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
                        {FORMATION_TYPE_LABELS[f.type]}
                      </span>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-6">
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] mb-2"
                         style={{ color: 'var(--text-accent)' }}>{f.categoryName}</div>
                    <h3 className="font-heading text-[18px] leading-[1.2] mb-2"
                        style={{ color: 'var(--text-strong)', fontWeight: 400 }}>{f.title}</h3>
                    <p className="text-[14px] leading-[1.65] mb-4 overflow-hidden"
                       style={{ color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as React.CSSProperties['WebkitBoxOrient'] }}>
                      {f.description}
                    </p>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      {f.duration && (
                        <span className="text-[12px] font-medium px-3 py-1 rounded-[8px] border"
                              style={{ color: 'var(--text-muted)', borderColor: 'var(--border-default)' }}>
                          {f.duration}h de formation
                        </span>
                      )}
                      <Link href={`/formations/${f.id}`}
                            className="text-[13px] font-semibold flex items-center gap-1 transition-all hover:-translate-y-px ml-auto"
                            style={{ color: 'var(--text-accent)' }}>
                        Plus d&apos;infos <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      </>)}

      {/* ══ À PROPOS ══════════════════════════════════════════════════════════ */}
      {space === 'accueil' && (<>
      <section id="about" className="relative py-28">
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-start"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Qui sommes-nous ?</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-6"
                style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              MIA Académie,<br />l&apos;académie qui<br />transforme les talents
            </h2>
            <p className="text-[15px] leading-[1.82] mb-5" style={{ color: 'var(--text-muted)' }}>
              MIA Académie est un centre de formation professionnelle certifié Qualiopi.
              Nous croyons que chaque apprenant mérite une formation de qualité, accessible
              et directement opérationnelle.
            </p>
            <p className="text-[15px] leading-[1.82]" style={{ color: 'var(--text-muted)' }}>
              Notre mission : vous donner les compétences pour réussir dans un marché du
              travail en constante évolution.
            </p>
          </div>
          <div className="reveal-up grid grid-cols-2 gap-x-10 gap-y-10">
            {[
              { n: '2026', label: 'Année de fondation'   },
            ].map(({ n, label }) => (
              <div key={label}>
                <div className="font-heading leading-none mb-2 tracking-[-0.04em]"
                     style={{ fontSize: 'clamp(34px, 4vw, 48px)', color: 'var(--text-accent)', fontWeight: 400 }}>
                  {n}
                </div>
                <p className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ POURQUOI MIA ═══════════════════════════════════════════════════════ */}
      <section id="pourquoi" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="mx-auto max-w-[1200px] px-8">
          <SectionLabel>Pourquoi nous choisir ?</SectionLabel>
          <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-16 max-w-[580px]"
              style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
            La seule académie avec double expertise Conseil &amp; Formation
          </h2>

          {(space === 'entreprises' ? PILLARS_ENTREPRISES : PILLARS).map((p, pidx) => (
            <div key={p.n} className="pillar-row grid items-start py-14"
                 style={{
                   gridTemplateColumns: '110px 1fr',
                   borderTop:    pidx === 0 ? '1px solid var(--border-default)' : undefined,
                   borderBottom: '1px solid var(--border-default)',
                 }}>
              <div className="ghost-n">{p.n}</div>
              <div className="pr-12">
                <p className="text-[19px] font-semibold tracking-[-0.02em] mb-3"
                   style={{ color: 'var(--text-strong)' }}>{p.title}</p>
                <p className="text-[14px] leading-[1.82]" style={{ color: 'var(--text-muted)' }}>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ CERTIFICATIONS ════════════════════════════════════════════════════ */}
      {space !== 'particuliers' && (<>
      <section id="certifications" className="relative py-28">
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-center"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Nos certifications</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-5"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Certifications reconnues par les professionnels
            </h2>
            <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>
              Nos formations débouchent sur des certifications officiellement reconnues
              et valorisées sur le marché national et international.
            </p>
          </div>
          <div className="reveal-up flex flex-wrap gap-3">
            {CERTS.map(c => (
              <div key={c} className="flex items-center gap-2.5 px-5 py-3 rounded-full"
                   style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--text-accent)' }} />
                <span className="text-[14px] font-semibold" style={{ color: 'var(--text-strong)' }}>{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ FINANCEMENTS ══════════════════════════════════════════════════════ */}
      {space !== 'accueil' && (<>
      <section id="financements" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-start"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Nos financements</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-5"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              {space === 'entreprises'
                ? <>Former vos équipes,<br />avec le bon financement</>
                : <>Votre formation,<br />sans obstacle financier</>}
            </h2>
            <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>
              {space === 'entreprises'
                ? 'Nous vous aidons à identifier le financement adapté et vous fournissons les documents nécessaires pour votre demande de prise en charge.'
                : 'Plusieurs dispositifs sont disponibles pour rendre votre formation accessible quelle que soit votre situation professionnelle.'}
            </p>
          </div>
          <div className="reveal-up flex flex-col" style={{ borderTop: '1px solid var(--border-default)' }}>
            {FINANCEMENTS[space].map((f) => (
              <div key={f.title} className="flex items-center gap-5 py-6"
                   style={{ borderBottom: '1px solid var(--border-default)' }}>
                <span className="text-[11px] font-bold w-8 shrink-0 tracking-[0.04em]"
                      style={{ color: 'var(--text-muted)' }}>{f.n}</span>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold" style={{ color: 'var(--text-strong)' }}>{f.title}</p>
                  <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{f.detail}</p>
                </div>
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shrink-0"
                     style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--text-accent)' }} />
                  <span className="text-[12px] font-semibold" style={{ color: 'var(--text-accent)' }}>Disponible</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ CTA — rounded dark container ══════════════════════════════════════ */}
      {space === 'particuliers' && (<>
      <section id="cta" className="py-12 sm:py-20 px-4 sm:px-8">
        <div id="cta-inner"
             className="mx-auto max-w-[1200px] rounded-[28px] p-16 grid items-center gap-10"
             style={{ background: 'var(--mia-near-black)', gridTemplateColumns: '1.3fr 0.7fr' }}>
          <div>
            <div className="mb-6">
              <Image src={logoLightSrc} alt="MIA Académie" width={60} height={60} className="object-contain" />
            </div>
            <div className="text-[11px] font-bold uppercase tracking-[0.1em] mb-4"
                 style={{ color: 'var(--text-accent)' }}>
              Prêt à commencer ?
            </div>
            <h2 className="font-heading leading-[1.1] tracking-[-0.02em] mb-5"
                style={{ fontSize: 'clamp(28px, 4vw, 44px)', color: '#fff', fontWeight: 400 }}>
              Rejoignez MIA Académie<br />dès aujourd&apos;hui
            </h2>
            <p className="text-[16px] leading-[1.7]" style={{ color: 'var(--mia-slate)' }}>
              Accédez à votre espace pour consulter vos formations et démarrer votre
              parcours vers la certification.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/login"
                  className="inline-flex items-center justify-center gap-2 font-semibold text-[14px] px-6 py-3 rounded-[32px] text-white transition-all hover:-translate-y-px"
                  style={{ background: 'var(--mia-purple)' }}>
              Se connecter <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register"
                  className="inline-flex items-center justify-center gap-2 font-semibold text-[14px] px-6 py-3 rounded-[32px] transition-all hover:-translate-y-px"
                  style={{ border: '1.5px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)' }}>
              Créer un compte étudiant
            </Link>
          </div>
        </div>
      </section>
      </>)}

      {/* ── Vous êtes formateur ? ───────────────────────────────────── */}
      {space === 'accueil' && (<>
      <section className="relative py-20" style={{ background: 'var(--surface-default)' }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="reveal-up rounded-[24px] px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-8"
               style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
            <div className="flex flex-col gap-4 max-w-lg">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ background: 'var(--mia-purple)', color: '#fff' }}>
                  Intervenants
                </span>
              </div>
              <h2 className="font-heading leading-tight tracking-tight"
                  style={{ fontSize: 'clamp(22px, 2.5vw, 30px)', color: 'var(--text-strong)', fontWeight: 600 }}>
                Vous êtes formateur ?
              </h2>
              <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Rejoignez notre réseau d&apos;intervenants et partagez votre expertise avec nos apprenants.
                Déposez votre candidature en quelques minutes.
              </p>
              <ul className="flex flex-col gap-2">
                {[
                  'Formations certifiées et reconnues',
                  'Flexibilité : présentiel ou distanciel',
                  'Accompagnement pédagogique dédié',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2 text-[14px]" style={{ color: 'var(--text-muted)' }}>
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--mia-purple)' }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0">
              <Link href="/rejoindre-notre-equipe"
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[32px] text-white text-[15px] font-semibold transition-all hover:-translate-y-px"
                    style={{ background: 'var(--mia-purple)' }}>
                Candidater maintenant
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      </>)}

      {/* ══ CONTACT ═══════════════════════════════════════════════════════════ */}
      <section id="contact" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid items-start gap-20"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Contact</SectionLabel>
            <h2 className="font-heading leading-[1.05] tracking-[-0.02em] mb-5"
                style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              {space === 'entreprises' ? <>Parlons des besoins<br />de vos équipes</> : <>Parlons de votre<br />projet de formation</>}
            </h2>
            <p className="text-[15px] leading-[1.82] mb-8" style={{ color: 'var(--text-muted)' }}>
              Notre équipe pédagogique est disponible pour répondre à toutes vos questions
              et vous orienter vers la formation la plus adaptée à votre profil.
            </p>
            <div className="flex flex-col gap-4 mb-8">
              {[
                { Icon: MapPin, text: '144 AVENUE CHARLES DE GAULLE, 92200 NEUILLY-SUR-SEINE' },
                { Icon: Phone,  text: '06 17 73 27 36'        },
                { Icon: Mail,   text: 'contact@mia-academie.com' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-start gap-3.5 text-[14px]"
                     style={{ color: 'var(--text-muted)' }}>
                  <div className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
                       style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                    <Icon className="w-4 h-4" style={{ color: 'var(--text-accent)' }} />
                  </div>
                  {text}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              {space === 'entreprises' && (
                <Link href="/demande-formation"
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                      style={{ background: 'var(--mia-purple)' }}>
                  Demander un devis <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link href="/planifier"
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                    style={{ background: 'var(--mia-near-black)' }}>
                Planifier un échange <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="reveal-up">
            <SectionLabel>Horaires</SectionLabel>
            <h2 className="font-heading leading-[1.05] tracking-[-0.02em] mb-6"
                style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Horaires d&apos;ouverture
            </h2>
            <div className="rounded-[16px] overflow-hidden"
                 style={{ border: '1px solid var(--border-default)' }}>
              {[
                { day: 'Lun – Ven', hours: '08h30 – 19h00', closed: false },
                { day: 'Samedi',    hours: '09h00 – 13h00', closed: false },
                { day: 'Dimanche',  hours: 'Fermé',          closed: true  },
              ].map(({ day, hours, closed }, i, arr) => (
                <div key={day} className="flex items-center justify-between px-6 py-4"
                     style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border-default)' : 'none' }}>
                  <div className="flex items-center gap-3 text-[14px] font-semibold"
                       style={{ color: 'var(--text-strong)' }}>
                    <Clock className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                    {day}
                  </div>
                  <span className="text-[14px] font-medium"
                        style={{ color: closed ? 'var(--mia-coral)' : 'var(--text-muted)' }}>
                    {hours}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER — 4-col dark ════════════════════════════════════════════════ */}
      <footer id="footer" style={{ background: 'var(--mia-near-black)', color: '#fff' }}>
        <div className="mx-auto max-w-[1200px] px-8 pt-16 pb-10">
          <div className="footer-grid grid gap-10 mb-14"
               style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1.4fr' }}>
            {/* Brand */}
            <div className="footer-brand">
              <div className="mb-4">
                <Image src={logoLightSrc} alt="MIA Académie" width={60} height={60} className="object-contain" />
              </div>
              <p className="text-[14px] leading-[1.6] max-w-[200px]" style={{ color: 'var(--mia-slate)' }}>
                Centre de formation professionnelle certifié. Building skills. Shaping futures.
              </p>
              <QualiopiBadge />
            </div>

            {/* Link columns */}
            {FOOTER_COLS.map(({ heading, links }) => (
              <div key={heading}>
                <p className="text-[11px] font-bold tracking-[0.1em] uppercase mb-5"
                   style={{ color: 'var(--mia-slate)' }}>{heading}</p>
                <div className="flex flex-col gap-3">
                  {links.map(({ label, href }) => (
                    <Link key={label} href={href}
                       className="text-[14px] transition-colors"
                       style={{ color: 'rgba(255,255,255,0.45)' }}
                       onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#fff'}
                       onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.45)'}>
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            {/* Newsletter */}
            <div>
              <p className="text-[11px] font-bold tracking-[0.1em] uppercase mb-5"
                 style={{ color: 'var(--mia-slate)' }}>Newsletter</p>
              <p className="text-[14px] mb-4" style={{ color: 'var(--mia-slate)' }}>
                Actualités mensuelles sur les compétences.
              </p>
              <div className="footer-newsletter-row flex gap-2">
                <input
                  placeholder="Email"
                  className="flex-1 rounded-[8px] px-3 py-2.5 text-[14px] outline-none"
                  style={{ background: '#22222A', border: '1px solid #33333D', color: '#fff' }}
                />
                <button
                  type="button"
                  className="px-4 py-2.5 rounded-[32px] font-semibold text-[13px] text-white transition-all hover:-translate-y-px"
                  style={{ background: 'var(--mia-purple)' }}>
                  S&apos;abonner
                </button>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between pt-6 flex-wrap gap-4"
               style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
              © {new Date().getFullYear()} MIA Académie. Tous droits réservés.
            </span>
            <div className="flex gap-5">
              {[['Confidentialité', '/legal/privacy'], ['Conditions', '/legal/terms']].map(([item, href]) => (
                <Link key={item} href={href}
                   className="text-[12px] transition-colors"
                   style={{ color: 'rgba(255,255,255,0.25)' }}
                   onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'}
                   onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.25)'}>
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
} // end LandingPage
