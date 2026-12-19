'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { DuelRace } from '@/components/DuelRace'
import { useAuth } from '@/context/AuthContext'
import { services } from '@/services'
import type { DuelView } from '@/types/api'

export default function DuelByIdPage() {
  const { id } = useParams<{ id: string }>()
  const [duel, setDuel] = useState<DuelView | null>(null)
  const { userData } = useAuth()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    services.duels.getById(id).then((r) => (r.success ? setDuel(r.data) : setError(r.error)))
  }, [id])

  if (error) return <div className="container mx-auto px-4 py-8"><p className="text-red-300">{error}</p><Link href="/duel" className="text-[#FE277E]">Retour aux duels</Link></div>
  if (!duel) return <div className="container mx-auto px-4 py-8 text-gray-400">Chargement…</div>
  if (duel.player1 !== userData?.id) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="mb-2 text-2xl font-bold">{duel.player1Name} vs {duel.player2Name}</h1>
        <p className="mb-6 text-gray-400">Duel en direct : {duel.wpm1} MPM contre {duel.wpm2} MPM. Seuls les participants peuvent jouer.</p>
        <Link href="/duel" className="text-[#FE277E]">Retour aux duels</Link>
      </div>
    )
  }
  return <DuelRace duel={duel} />
}
