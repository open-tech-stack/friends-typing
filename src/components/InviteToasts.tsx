'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Swords } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { labelFor } from '@/lib/catalog'
import { POLL_MS, services } from '@/services'
import type { DuelView } from '@/types/api'

/** Notification globale : un autre joueur te défie, où que tu sois dans l'application. */
export default function InviteToasts() {
  const { userData } = useAuth()
  const router = useRouter()
  const path = usePathname()
  const [list, setList] = useState<DuelView[]>([])

  useEffect(() => {
    if (!userData) return
    const poll = () => services.duels.incoming(userData.id).then(setList)
    poll()
    const t = setInterval(poll, POLL_MS.invites)
    return () => clearInterval(t)
  }, [userData])

  if (path === '/duel') return null // la page Duel affiche déjà les défis reçus
  return (
    <div className="fixed left-4 top-4 z-50 flex max-w-sm flex-col gap-3 md:left-auto md:right-4">
      <AnimatePresence>
        {list.map((d) => (
          <motion.div key={d.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} className="rounded-2xl border border-brand/40 bg-nav p-4 shadow-2xl backdrop-blur-xl">
            <div className="mb-1 flex items-center gap-2 font-semibold"><Swords size={18} className="text-brand" />{d.player1Name} te défie !</div>
            <p className="mb-3 text-sm text-muted">{labelFor(d.textId, d.lang).category} · {labelFor(d.textId, d.lang).theme}</p>
            <div className="flex gap-2">
              <button onClick={async () => { const r = await services.duels.respond(d.id, userData!.id, true); if (r.success) router.push(`/duel/${d.id}`) }} className="flex-1 rounded-lg bg-brand py-1.5 text-sm font-medium text-white hover:bg-[#E21D6D]">Accepter</button>
              <button onClick={async () => { await services.duels.respond(d.id, userData!.id, false); setList((l) => l.filter((x) => x.id !== d.id)) }} className="flex-1 rounded-lg border border-line-strong py-1.5 text-sm hover:bg-surface-2">Refuser</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
