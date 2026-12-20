'use client'

import { motion } from 'framer-motion'
import { User, Trophy, Zap, Clock, Activity, Edit, Swords, Award } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { LEVEL_COLORS, levelById } from '@/lib/certifications'
import { services } from '@/services'
import type { DuelView, TR_Certificate } from '@/types/api'

export default function ProfilePage() {
  const { userData: me, refresh } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState({ name: '', bio: '' })
  const [error, setError] = useState<string | null>(null)
  const [certs, setCerts] = useState<TR_Certificate[]>([])
  const [duels, setDuels] = useState<DuelView[]>([])

  useEffect(() => {
    if (!me) return
    setForm({ name: me.fullName, bio: me.bio ?? '' })
    services.certifications.listForUser(me.id).then(setCerts)
    services.duels.listForUser(me.id).then(setDuels)
  }, [me])

  if (!me) return null
  const userData = { name: me.fullName, email: me.email, bio: me.bio || 'Aucune bio pour le moment.', level: me.stats.rank, joinDate: me.createdAt }
  const st = me.stats

  const stats = [
    { icon: <Zap className="text-[#FE277E]" size={18} />, label: "Vitesse max", value: `${st.bestWpm} MPM` },
    { icon: <Clock className="text-[#3B556D]" size={18} />, label: "Précision", value: `${st.bestAccuracy}%` },
    { icon: <Trophy className="text-yellow-400" size={18} />, label: "Victoires", value: String(st.duelsWon + st.competitionsWon) },
    { icon: <Activity className="text-green-400" size={18} />, label: "Tests", value: String(st.testsCompleted) }
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const save = async () => {
    const r = await services.users.updateProfile(me.id, { fullName: form.name, bio: form.bio })
    if (!r.success) return setError(r.error)
    setError(null)
    setIsEditing(false)
    await refresh()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto"
      >
        {/* En-tête */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <User className="text-[#FE277E]" size={32} />
            <h1 className="text-3xl font-bold">Profil</h1>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 bg-surface hover:bg-surface-2 px-4 py-2 rounded-lg transition-colors"
          >
            <Edit size={18} />
            <span>{isEditing ? 'Annuler' : 'Modifier'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Section Profil */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm mb-6">
              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-[#FE277E]/10 rounded-full flex items-center justify-center mb-4">
                  <User className="text-[#FE277E]" size={36} />
                </div>
                
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    className="text-xl font-bold text-center bg-surface border border-line rounded-lg px-4 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-[#FE277E]/50"
                  />
                ) : (
                  <h2 className="text-xl font-bold">{userData.name}</h2>
                )}
                {!isEditing && (
                  <p className="text-sm text-muted">@{me.username} · <span className="font-mono">{me.playerCode}</span>{me.role !== 'user' && <span className="ml-2 rounded-full bg-brand/15 px-2 py-0.5 text-xs text-brand">{me.role === 'admin' ? 'Admin' : 'Expert'}</span>}</p>
                )}
                
                <span className="bg-[#FE277E]/10 text-[#FE277E] text-sm px-3 py-1 rounded-full">
                  {userData.level}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted">Email</label>
                                      <p className="text-fg">{userData.email}</p>
                </div>

                <div>
                  <label className="text-sm text-muted">Membre depuis</label>
                  <p className="text-fg">{userData.joinDate.toLocaleDateString('fr-FR')}</p>
                </div>

                <div>
                  <label className="text-sm text-muted">Bio</label>
                  {isEditing ? (
                    <textarea
                      name="bio"
                      value={form.bio}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full bg-surface border border-line rounded-lg px-4 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#FE277E]/50"
                    />
                  ) : (
                    <p className="text-fg">{userData.bio}</p>
                  )}
                </div>
              </div>

              {isEditing && (
                <>
                  {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
                  <button onClick={save} className="w-full mt-6 bg-[#FE277E] hover:bg-[#E21D6D] text-white py-2 px-4 rounded-lg transition-colors">
                    Enregistrer les modifications
                  </button>
                </>
              )}
            </div>

            {/* Récompenses */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
            >
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Trophy className="text-yellow-400" size={20} />
                Mes certifications
              </h3>

              <div className="space-y-3">
                {certs.length === 0 && <p className="text-sm text-muted">Aucun certificat pour l'instant. <Link href="/certifications" className="text-[#FE277E] hover:underline">Voir ma progression</Link></p>}
                {certs.map((c) => (
                  <Link key={c.id} href={`/certifications/${c.id}`} className="flex items-center gap-3 p-3 bg-sunken rounded-lg hover:bg-sunken">
                    <div className="p-2 rounded-full" style={{ background: `linear-gradient(135deg, ${LEVEL_COLORS[c.levelId].from}, ${LEVEL_COLORS[c.levelId].to})` }}>
                      <Award className="text-black" size={16} />
                    </div>
                    <div>
                      <p className="font-medium">{levelById(c.levelId)?.title}</p>
                      <p className="text-xs text-muted">{c.issuedAt.toLocaleDateString('fr-FR')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Section Statistiques */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {stat.icon}
                    <h3 className="text-lg font-semibold">{stat.label}</h3>
                  </div>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Historique des activités */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
            >
              <h3 className="text-lg font-semibold mb-6">Activités récentes</h3>
              
              <div className="space-y-4">
                {duels.length === 0 && <p className="text-sm text-muted">Aucune activité récente.</p>}
                {duels.slice(0, 6).map((d) => ({
                  type: 'Duel',
                  result: d.status !== 'completed' ? 'En attente' : d.winner === me.id ? 'Victoire' : 'Défaite',
                  wpm: d.wpm1,
                  opponent: d.player2Name,
                  date: d.createdAt,
                })).map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-center justify-between p-4 bg-sunken rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${activity.result.includes('Victoire') || activity.result.includes('Record') ? 'bg-[#FE277E]/10' : 'bg-[#3B556D]/10'}`}>
                        {activity.type === 'Duel' ? (
                          <Swords className={activity.result.includes('Victoire') ? 'text-[#FE277E]' : 'text-[#3B556D]'} size={18} />
                        ) : activity.type === 'Compétition' ? (
                          <Trophy className={activity.result.includes('place') ? 'text-yellow-400' : 'text-[#3B556D]'} size={18} />
                        ) : (
                          <Zap className="text-[#FE277E]" size={18} />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {activity.type} {activity.opponent && `contre ${activity.opponent}`}
                        </p>
                        <p className={`text-sm ${activity.result.includes('Victoire') || activity.result.includes('Record') ? 'text-[#FE277E]' : activity.result.includes('Défaite') ? 'text-red-400' : 'text-yellow-400'}`}>
                          {activity.result} • {activity.wpm} MPM
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted">
                      {activity.date.toLocaleDateString('fr-FR')}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}