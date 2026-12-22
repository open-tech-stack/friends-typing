'use client'

import { motion } from 'framer-motion'
import { Award, CheckCircle2, Circle, Lock } from 'lucide-react'
import Link from 'next/link'
import BackButton from '@/components/ui/BackButton'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { LEVEL_COLORS } from '@/lib/certifications'
import { services } from '@/services'
import type { CertificationProgress } from '@/types/api'

export default function CertificationsPage() {
  const { userData } = useAuth()
  const [items, setItems] = useState<CertificationProgress[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (userData) setItems(await services.certifications.progress(userData.id))
  }, [userData])

  useEffect(() => {
    load()
  }, [load])

  const claim = async (levelId: string) => {
    if (!userData) return
    const r = await services.certifications.claim(userData.id, levelId)
    if (!r.success) setError(r.error)
    else setError(null)
    load()
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <BackButton href="/dashboard" label="Retour à l'accueil" className="-ml-3 mb-2" />
      <h1 className="text-3xl font-bold mb-2">Certifications</h1>
      <p className="text-muted mb-8">Progresse en vitesse, précision et régularité pour obtenir des certificats vérifiables.</p>
      {error && <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      <div className="space-y-5">
        {items.map((p, i) => {
          const c = LEVEL_COLORS[p.level.id]
          const previousDone = i === 0 || !!items[i - 1].certificate || items[i - 1].eligible
          return (
            <motion.div key={p.level.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-line bg-surface p-6 backdrop-blur-sm">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
                  <Award className="text-black" size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">{p.level.title} <span className="text-sm font-normal text-muted">· {c.label}</span></h2>
                  <p className="text-sm text-muted">{p.level.description}</p>
                </div>
                <span className="ml-auto text-2xl font-bold" style={{ color: c.from }}>{p.percent}%</span>
              </div>

              <div className="h-2 rounded-full bg-surface-2 overflow-hidden mb-4">
                <div className="h-full transition-all" style={{ width: `${p.percent}%`, background: `linear-gradient(90deg, ${c.from}, ${c.to})` }} />
              </div>

              <ul className="grid gap-2 sm:grid-cols-3 mb-4 text-sm">
                {p.criteria.map((cr) => (
                  <li key={cr.label} className="flex items-start gap-2 text-muted">
                    {cr.done ? <CheckCircle2 size={16} className="mt-0.5 text-green-400 shrink-0" /> : <Circle size={16} className="mt-0.5 text-muted shrink-0" />}
                    <span>{cr.label}<br /><span className="text-muted">{cr.current} / {cr.target} {cr.unit}</span></span>
                  </li>
                ))}
              </ul>

              {p.certificate ? (
                <Link href={`/certifications/${p.certificate.id}`} className="inline-block rounded-lg bg-[#FE277E] px-4 py-2 text-sm font-medium text-white hover:bg-[#E21D6D]">
                  Voir mon certificat
                </Link>
              ) : p.eligible ? (
                <button onClick={() => claim(p.level.id)} className="rounded-lg bg-[#FE277E] px-4 py-2 text-sm font-medium text-white hover:bg-[#E21D6D]">
                  Obtenir mon certificat
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 text-sm text-muted">
                  <Lock size={14} /> {previousDone ? 'Continue de t’entraîner pour débloquer ce niveau' : 'Termine d’abord le niveau précédent'}
                </span>
              )}
            </motion.div>
          )
        })}
      </div>

      <p className="mt-8 text-sm text-muted">
        Tu as un code à contrôler ? <Link href="/certifications/verify" className="text-[#FE277E] hover:underline">Vérifier un certificat</Link>
      </p>
    </div>
  )
}
