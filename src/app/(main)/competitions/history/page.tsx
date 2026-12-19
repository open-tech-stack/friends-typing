'use client'

import { History } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { services } from '@/services'
import type { TR_Competition } from '@/types/api'

export default function HistoryPage() {
  const { userData } = useAuth()
  const [list, setList] = useState<TR_Competition[]>([])
  useEffect(() => {
    if (userData) services.competitions.historyForUser(userData.id).then(setList)
  }, [userData])

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3"><History className="text-[#FE277E]" size={28} /><h1 className="text-2xl font-bold">Historique des compétitions</h1></div>
      {list.length === 0 && <p className="text-gray-400">Aucune compétition terminée pour l&apos;instant. <Link href="/competitions/join" className="text-[#FE277E]">En rejoindre une</Link></p>}
      <div className="space-y-3">
        {list.map((c) => {
          const r = c.results.find((x) => x.userId === userData?.id)
          return (
            <Link key={c.id} href={`/competitions/${c.id}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/10">
              <div><p className="font-medium">{c.name}</p><p className="text-sm text-gray-400">{c.endTime.toLocaleDateString('fr-FR')} · {c.participants.length} participants</p></div>
              <span className="text-sm">{r ? `#${r.position} · ${r.wpm} MPM` : 'Non classé'}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
