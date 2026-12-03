import Link from 'next/link'
import './space-switch.css'

export type Space = 'accueil' | 'particuliers' | 'entreprises'

const ITEMS = [
  { space: 'particuliers', href: '/particuliers', label: 'Particuliers' },
  { space: 'entreprises',  href: '/entreprises',  label: 'Entreprises'  },
] as const

/** Sélecteur « Particuliers | Entreprises » affiché dans les menus. */
export default function SpaceSwitch({
  space,
  onNavigate,
}: {
  space?: Space
  onNavigate?: () => void
}) {
  return (
    <div className="space-switch" role="navigation" aria-label="Choisir votre espace">
      {ITEMS.map((item) => {
        const active = item.space === space
        return (
          <Link
            key={item.space}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`space-switch-item${active ? ' is-active' : ''}`}
          >
            {item.label}
          </Link>
        )
      })}
    </div>
  )
}
