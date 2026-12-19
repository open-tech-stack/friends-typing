'use client'

import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { services } from '@/services'

/** Recherche d'adversaire : en mode local, un joueur simulé est attribué. */
export default function RandomDuelPage() {
  const router = useRouter()
  const { userData } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!userData || started.current) return
    started.current = true
    const t = setTimeout(async () => {
      const r = await services.duels.startRandom(userData.id, 60)
      if (r.success) router.replace(`/duel/${r.data.id}`)
      else setError(r.error)
    }, 1200)
    return () => clearTimeout(t)
  }, [userData, router])

  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-gray-300">
      {error ? <p className="text-red-300">{error}</p> : (<><Loader2 className="animate-spin text-[#FE277E]" size={36} /><p>Recherche d&apos;un adversaire…</p></>)}
    </div>
  )
}
