'use client'

import { motion } from 'framer-motion'
import { Swords, UserPlus, Mail, Clock, Zap, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { services } from '@/services'
import type { DuelView } from '@/types/api'

export default function DuelPage() {
  const [email, setEmail] = useState('')
  const [isChallengeSent, setIsChallengeSent] = useState(false)
  const [selectedTime, setSelectedTime] = useState(60)

  const { userData } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [duelId, setDuelId] = useState<string | null>(null)
  const [position, setPosition] = useState(0)
  const [pending, setPending] = useState<DuelView[]>([])
  useEffect(() => {
    if (userData) services.leaderboard.positionOf(userData.id).then(setPosition)
    if (userData) services.duels.listForUser(userData.id).then((l) => setPending(l.filter((d) => d.status === 'pending')))
  }, [userData, isChallengeSent])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userData) return
    const r = await services.duels.challengeByEmail(userData.id, email, selectedTime)
    if (!r.success) return setError(r.error)
    setError(null)
    setDuelId(r.data.id)
    setIsChallengeSent(true)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <Swords className="text-[#FE277E]" size={32} />
          <h1 className="text-3xl font-bold">Défier un adversaire</h1>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {/* Formulaire de défi */}
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm"
          >
            <div className="flex items-center gap-3 mb-6">
              <Mail className="text-[#FE277E]" size={24} />
              <h2 className="text-xl font-semibold">Par email</h2>
            </div>

            {!isChallengeSent ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Email de l'adversaire</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FE277E]/50"
                    placeholder="adversaire@exemple.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Durée du duel</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[30, 60, 120].map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={`py-2 rounded-lg transition-colors ${selectedTime === time ? 'bg-[#FE277E] text-white' : 'bg-white/5 hover:bg-white/10'}`}
                      >
                        {time}s
                      </button>
                    ))}
                  </div>
                </div>

                {error && <p className="text-sm text-red-300">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#FE277E] hover:bg-[#E21D6D] text-white py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} />
                  Envoyer le défi
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-6"
              >
                <div className="bg-[#FE277E]/10 border border-[#FE277E]/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Mail className="text-[#FE277E]" size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">Défi créé !</h3>
                <p className="text-gray-400 mb-4">
                  Le défi pour <span className="text-white">{email}</span> est enregistré. L'envoi d'email sera actif avec le backend ; en attendant, joue ta manche.
                </p>
                {duelId && (
                  <Link href={`/duel/${duelId}`} className="inline-block mb-4 rounded-lg bg-[#FE277E] px-4 py-2 text-white hover:bg-[#E21D6D]">
                    Jouer ma manche
                  </Link>
                )}<br />
                <button
                  onClick={() => setIsChallengeSent(false)}
                  className="text-[#FE277E] hover:text-[#E21D6D] underline transition-colors"
                >
                  Envoyer un nouveau défi
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* Duel en attente */}
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm"
          >
            <div className="flex items-center gap-3 mb-6">
              <Clock className="text-[#3B556D]" size={24} />
              <h2 className="text-xl font-semibold">Duel en attente</h2>
            </div>

            <div className="space-y-4">
              {pending.length === 0 && <p className="text-sm text-gray-400">Aucun défi en attente.</p>}
              {pending.map((d) => (
                <Link key={d.id} href={`/duel/${d.id}`} className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#FE277E]/10 rounded-full flex items-center justify-center">
                      <UserPlus className="text-[#FE277E]" size={16} />
                    </div>
                    <span>{d.player2Name}</span>
                  </div>
                  <span className="text-sm text-gray-400">{d.createdAt.toLocaleDateString('fr-FR')}</span>
                </Link>
              ))}
            </div>

            <Link href="/duel" className="mt-6 block w-full text-center border border-[#3B556D] text-[#3B556D] hover:bg-[#3B556D]/10 py-2 px-4 rounded-lg transition-colors">
              Voir tous les duels
            </Link>
          </motion.div>
        </motion.div>

        {/* Statistiques de duel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Zap className="text-[#FE277E]" size={18} />
                  Victoires
                </h3>
                <p className="text-gray-400 text-sm">Total</p>
              </div>
              <span className="text-3xl font-bold">{userData?.stats.duelsWon ?? 0}</span>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Swords className="text-[#3B556D]" size={18} />
                  Duels
                </h3>
                <p className="text-gray-400 text-sm">Total effectués</p>
              </div>
              <span className="text-3xl font-bold">{(userData?.stats.duelsWon ?? 0) + (userData?.stats.duelsLost ?? 0)}</span>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Trophy className="text-yellow-400" size={18} />
                  Classement
                </h3>
                <p className="text-gray-400 text-sm">Position globale</p>
              </div>
              <span className="text-3xl font-bold">{position ? `#${position}` : '—'}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}