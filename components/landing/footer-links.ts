/** Colonnes de liens du pied de page (accueil, Particuliers, Entreprises). */
export const FOOTER_COLS = [
  {
    heading: 'Particuliers',
    links: [
      { label: 'Nos formations',   href: '/particuliers#formations'   },
      { label: 'Financements',     href: '/particuliers#financements' },
      { label: 'Créer un compte',  href: '/register'                  },
    ],
  },
  {
    heading: 'Entreprises',
    links: [
      { label: 'Notre offre',          href: '/entreprises#offre'  },
      { label: 'Demander un devis',    href: '/demande-formation'  },
      { label: 'Planifier un échange', href: '/planifier'          },
    ],
  },
]
