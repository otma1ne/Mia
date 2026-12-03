import Image from 'next/image'
import qualiopiLogo from '@/public/qualiopi-logo.png'

/** Logo Qualiopi cliquable : télécharge le certificat (pied de page). */
export default function QualiopiBadge() {
  return (
    <a
      href="/certificat-qualiopi-mia.pdf"
      download="Certificat-Qualiopi-MIA.pdf"
      title="Télécharger notre certificat Qualiopi (PDF)"
      aria-label="Télécharger notre certificat Qualiopi (PDF)"
      className="qualiopi-badge group mt-6 inline-flex flex-col items-start gap-2"
    >
      <span
        className="block rounded-[10px] bg-white p-2 transition-transform duration-200 group-hover:-translate-y-0.5"
        style={{ boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}
      >
        <Image
          src={qualiopiLogo}
          alt="Qualiopi, processus certifié. Catégorie : actions de formation"
          width={170}
          className="h-auto w-[170px]"
        />
      </span>
      <span
        className="text-[12px] underline-offset-2 transition-colors group-hover:underline"
        style={{ color: 'rgba(255,255,255,0.45)' }}
      >
        Télécharger le certificat
      </span>
    </a>
  )
}
