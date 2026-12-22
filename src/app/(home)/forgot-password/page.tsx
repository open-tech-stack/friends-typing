'use client'

import { Loader2, MailCheck } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import GlassCard from '@/components/ui/GlassCard'
import { useToast } from '@/context/ToastContext'
import { services } from '@/services'

export default function ForgotPasswordPage() {
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) return void toast.warning('Saisis une adresse e-mail valide.', 'Adresse incomplète')
    setBusy(true)
    const r = await services.auth.requestPasswordReset(email.trim())
    setBusy(false)
    if (r.success) { setDone(true); toast.success('Si ce compte existe, un e-mail vient de partir.', 'Demande envoyée') }
    else toast.error(r.error)
  }

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 pt-[72px]">
      <GlassCard className="w-full max-w-md p-8">
        <h1 className="mb-2 text-2xl font-bold">Mot de passe oublié</h1>
        {done ? (
          <div className="text-center">
            <MailCheck className="mx-auto mb-3 text-[#FE277E]" size={40} />
            <p className="text-muted">Si un compte existe pour <b className="text-fg">{email}</b>, tu vas recevoir un e-mail avec un lien valable <b className="text-fg">30 minutes</b>. Pense à vérifier tes courriers indésirables.</p>
            <button onClick={() => setDone(false)} className="mt-4 text-sm text-[#FE277E] hover:underline">Renvoyer à une autre adresse</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-muted">Saisis l&apos;adresse e-mail de ton compte pour recevoir un lien de réinitialisation.</p>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse e-mail" autoComplete="email"
              className="w-full rounded-lg border border-line-strong bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-[#FE277E]" />
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FE277E] py-3 text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />}Envoyer le lien</button>
          </form>
        )}
        <Link href="/login" className="mt-6 block text-center text-sm text-[#FE277E] hover:underline">Retour à la connexion</Link>
      </GlassCard>
    </div>
  )
}
