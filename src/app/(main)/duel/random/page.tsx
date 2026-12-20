'use client'

import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { randomTextId } from '@/lib/catalog'
import { services } from '@/services'

/** Duel rapide : un joueur disponible est tiré au sort (joueurs en ligne, sinon joueur simulé) sur un thème aléatoire. */
export default function RandomDuelPage() {
  const router = useRouter()
  const { userData } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!userData || started.current) return
    started.current = true
    const t = setTimeout(async () => {
      const online = await services.presence.listOnline(userData.id)
      const bots = online.filter((o) => o.simulated)
      const opp = bots[Math.floor(Math.random() * bots.length)] ?? online[0]
      if (!opp) return setError('Aucun adversaire disponible pour le moment')
      const r = await services.duels.challenge(userData.id, { target: opp.id, textId: randomTextId(), lang: userData.preferences.language, paragraphs: 1, mode: 'timed', timeLimit: 60 })
      if (r.success) router.replace(`/duel/${r.data.id}`); else setError(r.error)
    }, 1000)
    return () => clearTimeout(t)
  }, [userData, router])

  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-muted">
      {error ? <p className="text-red-400">{error}</p> : (<><Loader2 className="animate-spin text-brand" size={36} /><p>Recherche d&apos;un adversaire…</p></>)}
    </div>
  )
}
