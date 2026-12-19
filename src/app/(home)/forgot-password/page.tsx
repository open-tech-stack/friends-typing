'use client'

import Link from 'next/link'
import { useState } from 'react'
import GlassCard from '@/components/ui/GlassCard'
import { services } from '@/services'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await services.auth.requestPasswordReset(email)
    if (r.success) setDone(true)
    else setError(r.error)
  }

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 pt-[72px]">
      <GlassCard className="w-full max-w-md p-8">
        <h1 className="mb-2 text-2xl font-bold">Mot de passe oublié</h1>
        {done ? (
          <p className="text-gray-300">Si un compte existe pour cette adresse, un lien de réinitialisation sera envoyé (fonction active avec le backend).</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-gray-400">Saisis ton adresse email pour recevoir un lien de réinitialisation.</p>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse email"
              className="w-full rounded-lg border border-white/20 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-[#FE277E]" />
            {error && <p className="text-sm text-red-300">{error}</p>}
            <button className="w-full rounded-lg bg-[#FE277E] py-3 text-white">Envoyer</button>
          </form>
        )}
        <Link href="/login" className="mt-6 block text-center text-sm text-[#FE277E] hover:underline">Retour à la connexion</Link>
      </GlassCard>
    </div>
  )
}
