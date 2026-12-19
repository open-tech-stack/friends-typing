'use client'

import { motion } from 'framer-motion'
import { Calendar, Clock, KeyRound, Search, Trophy, Users, Zap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { services } from '@/services'
import type { TR_Competition } from '@/types/api'

export default function JoinCompetitionsPage() {
  const router = useRouter()
  const { userData } = useAuth()
  const [list, setList] = useState<TR_Competition[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    services.competitions.list().then((l) => setList(l.filter((c) => c.status !== 'completed')))
  }, [])

  const q = searchTerm.toLowerCase()
  const filtered = list.filter((c) => c.name.toLowerCase().includes(q) || (c.categories ?? []).some((x) => x.toLowerCase().includes(q)))

  const join = async (idOrCode: string) => {
    if (!userData) return
    const r = await services.competitions.join(userData.id, idOrCode)
    if (!r.success) return setError(r.error)
    router.push(`/competitions/${r.data.id}`)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="text-[#FE277E]" size={32} />
          <h1 className="text-3xl font-bold">Rejoindre une compétition</h1>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Rechercher une compétition..."
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FE277E]/50" />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); join(code) }} className="flex gap-2">
            <div className="relative flex-1">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Code d'invitation"
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 font-mono focus:outline-none focus:ring-2 focus:ring-[#FE277E]/50" />
            </div>
            <button className="rounded-lg bg-[#3B556D] px-4 text-white hover:bg-[#2A3E50]">Entrer</button>
          </form>
        </div>
        {error && <p className="mb-4 text-sm text-red-300">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 && <p className="text-gray-400">Aucune compétition ne correspond.</p>}
          {filtered.map((c, i) => {
            const joined = !!userData && c.participants.includes(userData.id)
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} whileHover={{ y: -5 }}
                className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold">{c.name}</h3>
                  <span className="bg-[#FE277E]/10 text-[#FE277E] text-xs px-2 py-1 rounded-full">{c.categories?.[0] ?? 'Général'}</span>
                </div>
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex items-center gap-2"><Users className="text-[#3B556D]" size={16} />{c.participants.length} participants</div>
                  <div className="flex items-center gap-2"><Clock className="text-[#3B556D]" size={16} />{Math.round((+c.endTime - +c.startTime) / 1000)} secondes</div>
                  <div className="flex items-center gap-2"><Calendar className="text-[#3B556D]" size={16} />{c.startTime.toLocaleString('fr-FR')}</div>
                  {c.tags?.[0] && <div className="flex items-center gap-2"><Zap className="text-[#FE277E]" size={16} /><span className="font-medium">Récompense : {c.tags[0]}</span></div>}
                </div>
                <button onClick={() => (joined ? router.push(`/competitions/${c.id}`) : join(c.id))}
                  className="w-full bg-[#FE277E] hover:bg-[#E21D6D] text-white py-2 px-4 rounded-lg transition-colors">
                  {joined ? 'Ouvrir' : 'Rejoindre'}
                </button>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
