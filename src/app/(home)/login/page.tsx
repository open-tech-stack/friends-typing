'use client'

import AnimatedButton from '@/components/ui/AnimatedButton'
import GlassCard from '@/components/ui/GlassCard'
import { motion } from 'framer-motion'
import { ArrowRight, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { AuthModal } from '@/components/ui/AuthModal'
import { useToast } from '@/context/ToastContext'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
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
  const { login } = useAuth()
  const toast = useToast()

  // Arrivée après expiration de session / déconnexion forcée
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.get('expired')) toast.warning('Ta session a expiré ou a été fermée sur un autre appareil. Reconnecte-toi pour continuer.', 'Session terminée')
    if (q.get('reset')) toast.success('Mot de passe modifié. Connecte-toi avec ton nouveau mot de passe.', 'Mot de passe mis à jour')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!identifier || !password) {
      toast.warning(!identifier ? "Saisis ton nom d'utilisateur ou ton e-mail." : 'Saisis ton mot de passe.', 'Champ manquant')
      return
    }

    setModal({
      type: 'loading',
      isOpen: true,
      title: 'Connexion en cours...',
      message: ''
    })

    const result = await login({ identifier, password })

    if (result.success) {
      setModal((m) => ({ ...m, isOpen: false }))
      toast.success(`Content de te revoir, ${result.data.fullName.split(' ')[0]} !`, 'Connexion réussie')
      router.push('/dashboard')
    } else {
      setModal((m) => ({ ...m, isOpen: false }))
      toast.error(result.error, 'Connexion impossible')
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
                Connexion
              </motion.h2>
              <p className="text-muted">
                Rejoignez la compétition de dactylographie
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    <Mail className="h-5 w-5 text-[#3B556D]" />
                  </div>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg focus:ring-2 focus:ring-[#FE277E] focus:border-transparent outline-none transition-all"
                    placeholder="Nom d'utilisateur ou email"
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

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-line-strong text-[#FE277E] focus:ring-[#FE277E]"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-muted">
                    Se souvenir de moi
                  </label>
                </div>

                <div className="text-sm">
                  <Link href="/forgot-password" className="font-medium text-[#FE277E] hover:underline">
                    Mot de passe oublié?
                  </Link>
                </div>
              </div>

              <AnimatedButton
                type="submit"
                className="w-full flex items-center justify-center gap-2">
                Se connecter <ArrowRight size={18} />
              </AnimatedButton>

              <p className="text-center text-sm text-muted mt-4">
                Pas de compte?{' '}
                <Link href="/register" className="font-medium text-[#FE277E] hover:underline">
                  Créer un compte
                </Link>
              </p>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}