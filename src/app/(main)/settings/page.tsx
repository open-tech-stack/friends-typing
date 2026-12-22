'use client'

import { motion } from 'framer-motion'
import { Settings, Palette, Keyboard, Bell, Shield, Mail } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import BackButton from '@/components/ui/BackButton'
import { useToast } from '@/context/ToastContext'
import { services } from '@/services'
import { useTheme } from '@/context/ThemeContext'
import type { PreferencesPatch, PrivacyPatch } from '@/types/api'

const THEMES = [['clair', 'light'], ['sombre', 'dark'], ['système', 'system']] as const
const VISIBILITY = [['public', 'public'], ['amis seulement', 'friends'], ['privé', 'private']] as const

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('appearance')
  const router = useRouter()
  const { userData, refresh, logout } = useAuth()
  const [saved, setSaved] = useState(false)
  const toast = useToast()
  const { mode: theme, setMode, setAnimations } = useTheme()
  const keyboardLayout = userData?.preferences.keyboardLayout ?? 'azerty'

  const savePrefs = async (patch: PreferencesPatch) => {
    if (!userData) return
    const r = await services.users.updatePreferences(userData.id, patch)
    if (!r.success) return void toast.error(r.error)
    await refresh()
    toast.success('Préférences enregistrées.')
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }
  const savePrivacy = async (patch: PrivacyPatch) => {
    if (!userData) return
    await services.users.updatePrivacy(userData.id, patch)
    await refresh()
  }
  const deleteAccount = async () => {
    if (!userData || !window.confirm('Supprimer définitivement ton compte et tes certificats ?')) return
    const r = await services.users.deleteAccount(userData.id)
    if (!r.success) return void toast.error(r.error)
    toast.info('Ton compte a été supprimé.', 'Au revoir')
    await logout()
    router.replace('/register')
  }
  const logoutAll = async () => {
    const r = await services.auth.logoutEverywhere()
    if (!r.success) return void toast.error(r.error)
    toast.success('Toutes tes sessions ont été fermées.', 'Déconnecté partout')
    await logout()
    router.replace('/login')
  }
  const [notifications, setNotifications] = useState({
    email: true,
    sounds: true,
    challenges: true,
    competitions: true
  })

  const handleNotificationChange = (key: string) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof notifications]
    }))
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <BackButton href="/dashboard" label="Retour à l'accueil" className="-ml-3 mb-2" />
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <Settings className="text-[#FE277E]" size={32} />
          <h1 className="text-3xl font-bold">Paramètres</h1>
          {saved && <span className="ml-auto text-sm text-green-400">Enregistré</span>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <nav className="bg-surface border border-line rounded-xl p-2 backdrop-blur-sm">
              <button
                onClick={() => setActiveTab('appearance')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'appearance' ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}
              >
                <Palette size={18} />
                <span>Apparence</span>
              </button>
              <button
                onClick={() => setActiveTab('keyboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'keyboard' ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}
              >
                <Keyboard size={18} />
                <span>Clavier</span>
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'notifications' ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}
              >
                <Bell size={18} />
                <span>Notifications</span>
              </button>
              <button
                onClick={() => setActiveTab('privacy')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'privacy' ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}
              >
                <Shield size={18} />
                <span>Confidentialité</span>
              </button>
              <button
                onClick={() => setActiveTab('account')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'account' ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}
              >
                <Mail size={18} />
                <span>Compte</span>
              </button>
            </nav>
          </motion.div>

          {/* Contenu */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            {/* Apparence */}
            {activeTab === 'appearance' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Palette className="text-[#FE277E]" size={24} />
                  Apparence
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Thème</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {THEMES.map(([option, value]) => (
                        <button
                          key={option}
                          onClick={() => { setMode(value); void savePrefs({ theme: value }) }}
                          className={`py-3 rounded-lg transition-colors ${theme === value ? 'bg-[#FE277E] text-white' : 'bg-surface hover:bg-surface-2'}`}
                        >
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">Animations</h3>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={userData?.preferences.enableAnimations ?? true} onChange={(e) => { setAnimations(e.target.checked); void savePrefs({ enableAnimations: e.target.checked }) }} />
                        <div className="relative w-11 h-6 bg-surface-2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-line-strong after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FE277E]"></div>
                        <span>Activer les animations</span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Clavier */}
            {activeTab === 'keyboard' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Keyboard className="text-[#FE277E]" size={24} />
                  Paramètres clavier
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Disposition</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {['azerty', 'qwerty', 'bépo'].map((layout) => (
                        <button
                          key={layout}
                          onClick={() => savePrefs({ keyboardLayout: layout as PreferencesPatch['keyboardLayout'] })}
                          className={`py-3 rounded-lg transition-colors ${keyboardLayout === layout ? 'bg-[#FE277E] text-white' : 'bg-surface hover:bg-surface-2'}`}
                        >
                          {layout.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">Langue des textes de frappe</h3>
                    <div className="grid grid-cols-2 gap-3 max-w-sm">
                      {([['fr', 'Français'], ['en', 'English']] as const).map(([v, l]) => (
                        <button key={v} onClick={() => savePrefs({ language: v })} className={`py-3 rounded-lg transition-colors ${userData?.preferences.language === v ? 'bg-[#FE277E] text-white' : 'bg-surface hover:bg-surface-2'}`}>{l}</button>
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-muted">Les 60 thèmes existent dans les deux langues ; tu peux aussi changer la langue à chaque partie.</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">Sons clavier</h3>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={userData?.preferences.keyboardSounds ?? false} onChange={(e) => savePrefs({ keyboardSounds: e.target.checked })} />
                        <div className="relative w-11 h-6 bg-surface-2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-line-strong after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FE277E]"></div>
                        <span>Activer les sons de frappe</span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Bell className="text-[#FE277E]" size={24} />
                  Paramètres de notification
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Types de notifications</h3>
                    <div className="space-y-3">
                      {Object.entries(notifications).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between p-4 bg-sunken rounded-lg">
                          <div>
                            <p className="font-medium">
                              {key === 'email' && 'Emails'}
                              {key === 'sounds' && 'Sons'}
                              {key === 'challenges' && 'Défis'}
                              {key === 'competitions' && 'Compétitions'}
                            </p>
                            <p className="text-sm text-muted">
                              {key === 'email' && 'Recevoir des notifications par email'}
                              {key === 'sounds' && 'Jouer des sons pour les notifications'}
                              {key === 'challenges' && 'Notifications pour les nouveaux défis'}
                              {key === 'competitions' && 'Notifications pour les compétitions'}
                            </p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={value}
                              onChange={() => handleNotificationChange(key)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-surface-2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-line-strong after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FE277E]"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Confidentialité */}
            {activeTab === 'privacy' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Shield className="text-[#FE277E]" size={24} />
                  Confidentialité et sécurité
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Visibilité du profil</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {VISIBILITY.map(([option, value]) => (
                        <button
                          key={option}
                          onClick={() => savePrivacy({ profileVisibility: value })}
                          className={`py-3 rounded-lg transition-colors ${userData?.privacy.profileVisibility === value ? 'bg-[#FE277E] text-white' : 'bg-surface hover:bg-surface-2'}`}
                        >
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">Historique de dactylographie</h3>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={userData?.privacy.saveHistory ?? true} onChange={(e) => savePrivacy({ saveHistory: e.target.checked })} />
                        <div className="relative w-11 h-6 bg-surface-2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-line-strong after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FE277E]"></div>
                        <span>Enregistrer mes résultats</span>
                      </label>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* Compte */}
            {activeTab === 'account' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Mail className="text-[#FE277E]" size={24} />
                  Paramètres du compte
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Email</h3>
                    <div className="flex items-center gap-4">
                      <input
                        type="email"
                        readOnly
                        value={userData?.email ?? ''}
                        className="flex-1 bg-surface border border-line rounded-lg px-4 py-3 text-muted"
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-2">Sécurité de la session</h3>
                    <p className="text-muted mb-3">Si tu as utilisé un appareil partagé ou perdu un téléphone, ferme toutes tes sessions ouvertes.</p>
                    <button onClick={logoutAll} className="rounded-lg border border-line-strong px-5 py-2.5 hover:bg-surface-2">Se déconnecter de tous les appareils</button>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">Suppression du compte</h3>
                    <p className="text-muted mb-4">
                      La suppression de votre compte est permanente. Toutes vos données seront effacées et ne pourront pas être récupérées.
                    </p>
                    <button onClick={deleteAccount} className="text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-300/30 py-3 px-6 rounded-lg transition-colors">
                      Supprimer mon compte
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}