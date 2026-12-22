'use client'

import { Eye, EyeOff, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import GlassCard from '@/components/ui/GlassCard'
import { useToast } from '@/context/ToastContext'
import { services } from '@/services'

/** Page ouverte depuis le lien de l'e-mail : /reset-password?token=… */
export default function ResetPasswordPage() {
  const router = useRouter()
  const toast = useToast()
  const [token, setToken] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') ?? '')
    window.history.replaceState(null, '', '/reset-password') // retire le jeton de la barre d'adresse et de l'historique
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) return void toast.warning('Le mot de passe doit contenir au moins 8 caractères.', 'Mot de passe trop court')
    if (password !== confirm) return void toast.warning('Les deux mots de passe ne correspondent pas.', 'Confirmation différente')
    setBusy(true)
    const r = await services.auth.confirmPasswordReset(token!, password)
    setBusy(false)
    if (r.success) router.replace('/login?reset=1')
    else toast.error(r.error, 'Lien invalide ou expiré')
  }

  const field = 'w-full rounded-lg border border-line-strong bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-[#FE277E]'
  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 pt-[72px]">
      <GlassCard className="w-full max-w-md p-8">
        <h1 className="mb-2 text-2xl font-bold">Nouveau mot de passe</h1>
        {token === null ? null : !token ? (
          <div>
            <p className="text-muted">Ce lien est incomplet. Demande un nouveau lien de réinitialisation.</p>
            <Link href="/forgot-password" className="mt-4 block text-center text-[#FE277E] hover:underline">Demander un nouveau lien</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-muted">Choisis un mot de passe d&apos;au moins 8 caractères. Toutes tes sessions ouvertes seront déconnectées.</p>
            <div className="relative">
              <input type={show ? 'text' : 'password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nouveau mot de passe" autoComplete="new-password" className={`${field} pr-10`} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Masquer' : 'Afficher'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <input type={show ? 'text' : 'password'} required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirme le mot de passe" autoComplete="new-password" className={field} />
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FE277E] py-3 text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />}Enregistrer</button>
          </form>
        )}
        <Link href="/login" className="mt-6 block text-center text-sm text-[#FE277E] hover:underline">Retour à la connexion</Link>
      </GlassCard>
    </div>
  )
}
