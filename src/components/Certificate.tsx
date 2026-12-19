import { Award } from 'lucide-react'
import { LEVEL_COLORS, levelById } from '@/lib/certifications'
import type { TR_Certificate } from '@/types/api'

/** Rendu visuel d'un certificat (à l'écran, à l'impression). */
export function Certificate({ cert }: { cert: TR_Certificate }) {
  const level = levelById(cert.levelId)
  const c = LEVEL_COLORS[cert.levelId]
  const date = cert.issuedAt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div id="certificate" className="relative mx-auto w-full max-w-3xl aspect-[1.414/1] rounded-2xl bg-[#0f1420] p-[3px]" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
      <div className="flex h-full w-full flex-col items-center justify-between rounded-[14px] bg-[#0f1420] px-6 py-8 text-center text-white sm:px-12">
        <div>
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
            <Award className="text-black" size={28} />
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-400">FriendsTyping · Certificat de dactylographie</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Décerné à</p>
          <h2 className="my-2 text-3xl font-bold sm:text-4xl">{cert.userName}</h2>
          <p className="text-lg font-semibold" style={{ color: c.from }}>{level?.title} — niveau {c.label}</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-gray-400">
            pour avoir atteint {cert.wpm} mots/min avec {cert.accuracy} % de précision sur {cert.testsCompleted} tests.
          </p>
        </div>
        <div className="flex w-full items-end justify-between text-xs text-gray-400">
          <span>Délivré le {date}</span>
          <span className="font-mono">Code : {cert.code}</span>
        </div>
      </div>
    </div>
  )
}
