// app/register/page.tsx
'use client'

import AnimatedButton from '@/components/ui/AnimatedButton'
import GlassCard from '@/components/ui/GlassCard'
import { motion } from 'framer-motion'
import { ArrowRight, Mail, Lock, Eye, EyeOff, User } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { services } from '@/services'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { AuthModal } from '@/components/ui/AuthModal'

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [usernameState, setUsernameState] = useState<'idle' | 'ok' | 'taken' | 'invalid'>('idle')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [modal, setModal] = useState<{
    type: 'loading' | 'success' | 'error'
    isOpen: boolean
    title: string
    message?: string
  }>({ 
    type: 'loading', 
    isOpen: false, 
    title: '' 
  })
  const router = useRouter()
  const { register } = useAuth()

  useEffect(() => {
    const u = username.trim().toLowerCase()
    if (!u) { setUsernameState('idle'); return }
    const t = setTimeout(async () => {
      const r = await services.auth.checkUsername(u)
      setUsernameState(!r.success ? 'invalid' : r.data.available ? 'ok' : 'taken')
    }, 300)
    return () => clearTimeout(t)
  }, [username])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fullName || !email || !password) {
      setModal({
        type: 'error',
        isOpen: true,
        title: 'Champs manquants',
        message: 'Veuillez remplir tous les champs'
      })
      return
    }

    if (!termsAccepted) {
      setModal({
        type: 'error',
        isOpen: true,
        title: 'Conditions non acceptées',
        message: 'Vous devez accepter les conditions d\'utilisation'
      })
      return
    }

    setModal({
      type: 'loading',
      isOpen: true,
      title: 'Création du compte...',
      message: ''
    })

    const result = await register({ email, password, fullName, username: username.trim() || undefined })

    if (result.success) {
      setModal({
        type: 'success',
        isOpen: true,
        title: 'Compte créé !',
        message: `Ton identifiant : @${result.data.username} · ton code joueur : ${result.data.playerCode} (partage-le pour être défié).`
      })
      setTimeout(() => router.push('/dashboard'), 3200)
    } else {
      setModal({
        type: 'error',
        isOpen: true,
        title: 'Erreur d\'inscription',
        message: result.error
      })
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden pt-[72px]">
      <div className="relative z-10 container mx-auto px-4 h-full flex items-center justify-center py-12">
        <AuthModal
          isOpen={modal.isOpen}
          type={modal.type}
          title={modal.title}
          message={modal.message}
          onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
        />

        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard className="p-8">
            <div className="text-center mb-8">
              <motion.h2
                className="text-3xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#FE277E] to-[#3B556D]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Créer un compte
              </motion.h2>
              <p className="text-muted">
                Rejoignez notre communauté de dactylographes
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    <User className="h-5 w-5 text-[#FE277E]" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg focus:ring-2 focus:ring-[#FE277E] focus:border-transparent outline-none transition-all"
                    placeholder="Nom complet"
                  />
                </div>

                <div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-[#3B556D]">@</span>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase())}
                      className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg focus:ring-2 focus:ring-[#FE277E] focus:border-transparent outline-none transition-all"
                      placeholder="Nom d'utilisateur (facultatif, généré sinon)"
                    />
                  </div>
                  {usernameState !== 'idle' && (
                    <p className={`mt-1 text-xs ${usernameState === 'ok' ? 'text-green-500' : 'text-red-500'}`}>
                      {usernameState === 'ok' ? 'Disponible' : usernameState === 'taken' ? 'Déjà pris' : '3 à 20 caractères : lettres minuscules, chiffres, _'}
                    </p>
                  )}
                </div>

                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    <Mail className="h-5 w-5 text-[#3B556D]" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg focus:ring-2 focus:ring-[#FE277E] focus:border-transparent outline-none transition-all"
                    placeholder="Adresse email"
                  />
                </div>

                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    <Lock className="h-5 w-5 text-[#FE277E]" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-transparent border border-line-strong rounded-lg focus:ring-2 focus:ring-[#FE277E] focus:border-transparent outline-none transition-all"
                    placeholder="Mot de passe"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted hover:text-fg"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="h-4 w-4 rounded border-line-strong text-[#FE277E] focus:ring-[#FE277E]"
                />
                <label htmlFor="terms" className="ml-2 block text-sm text-muted">
                  J'accepte les <Link href="/terms" className="font-medium text-[#FE277E] hover:underline">conditions d'utilisation</Link>
                </label>
              </div>

              <AnimatedButton
                type="submit"
                className="w-full flex items-center justify-center gap-2">
                S'inscrire <ArrowRight size={18} />
              </AnimatedButton>

              <p className="text-center text-sm text-muted mt-4">
                Déjà un compte?{' '}
                <Link href="/login" className="font-medium text-[#FE277E] hover:underline">
                  Se connecter
                </Link>
              </p>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}