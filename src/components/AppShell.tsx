'use client'

import { useAuth } from '@/context/AuthContext'
import { motion } from 'framer-motion'
import { Home, Keyboard, Swords, Trophy, User, Settings, LogOut, Award, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import MusicControl from '@/components/MusicControl'
import InviteToasts from '@/components/InviteToasts'
import ActivityAlerts from '@/components/ActivityAlerts'
import Avatar from '@/components/ui/Avatar'
import { PageSkeleton } from '@/components/ui/Spinner'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { MusicProvider } from '@/context/MusicContext'
import { services } from '@/services'

export default function AppShell(props: { children: React.ReactNode }) {
  return <MusicProvider><MainShell {...props} /></MusicProvider>
}

function MainShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { currentUser, userData, loading, expired, logout } = useAuth()
  const uid = currentUser?.uid
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Garde de route : les pages de l'application exigent une session
  useEffect(() => {
    if (!loading && !currentUser) router.replace(expired ? '/login?expired=1' : '/login')
  }, [loading, currentUser, expired, router])

  useEffect(() => setMobileOpen(false), [pathname])

  // Présence : le joueur apparaît « en ligne » tant que l'application est ouverte
  useEffect(() => {
    if (!uid) return
    const beat = () => void services.presence.heartbeat(uid)
    beat()
    const t = setInterval(beat, 15_000)
    const off = () => void services.presence.leave(uid)
    window.addEventListener('pagehide', off)
    return () => { clearInterval(t); window.removeEventListener('pagehide', off); off() }
  }, [uid])

  const handleLogout = async () => {
    if (uid) await services.presence.leave(uid)
    await logout()
    router.replace('/login')
  }

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Accueil' },
    { href: '/typing-test', icon: Keyboard, label: 'Typing Test' },
    { href: '/duel', icon: Swords, label: 'Duel' },
    { href: '/competitions', icon: Trophy, label: 'Compétitions' },
    { href: '/certifications', icon: Award, label: 'Certifications' },
    { href: '/profile', icon: User, label: 'Profil' },
    { href: '/settings', icon: Settings, label: 'Paramètres' },
  ]

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed)
  }

  if (loading || !currentUser) {
    return <div className="h-screen w-full"><PageSkeleton /></div>
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar élégante */}
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className={`hidden md:flex flex-col ${isSidebarCollapsed ? 'w-20' : 'w-64'} border-r border-line bg-surface backdrop-blur-lg transition-all duration-300 relative`}
      >
        <div className={`p-6 border-b border-line ${isSidebarCollapsed ? 'flex justify-center' : ''}`}>
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FE277E] rounded-full flex items-center justify-center">
              <Keyboard className="text-white" size={18} />
            </div>
            {!isSidebarCollapsed && <span className="text-lg font-semibold">FriendsTyping</span>}
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive(item.href) ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'} ${isSidebarCollapsed ? 'justify-center' : ''}`}
              title={isSidebarCollapsed ? item.label : undefined}
            >
              <item.icon size={18} />
              {!isSidebarCollapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        {userData && (
          <Link href="/profile" className={`mx-4 mb-3 flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 p-3 hover:bg-surface-2 ${isSidebarCollapsed ? 'justify-center !mx-2 !p-2' : ''}`} title={isSidebarCollapsed ? userData.fullName : undefined}>
            <Avatar name={userData.fullName} src={userData.avatar} size={isSidebarCollapsed ? 32 : 38} />
            {!isSidebarCollapsed && (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-medium">{userData.fullName}</span>
                <span className="block truncate text-xs text-muted">@{userData.username} · {userData.playerCode}</span>
              </span>
            )}
          </Link>
        )}

        <div className={`p-4 border-t border-line ${isSidebarCollapsed ? 'flex flex-col items-center gap-3' : 'space-y-3'}`}>
          {!isSidebarCollapsed && <ThemeToggle className="w-full justify-between" />}
          <button 
            onClick={handleLogout}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-2 transition-colors w-full ${isSidebarCollapsed ? 'justify-center' : ''}`}
            title={isSidebarCollapsed ? "Déconnexion" : undefined}
          >
            <LogOut size={18} />
            {!isSidebarCollapsed && <span>Déconnexion</span>}
          </button>
        </div>

        {/* Bouton de réduction/extension */}
        <button
          onClick={toggleSidebar}
          className="absolute right-1.5 top-6 bg-surface-2 backdrop-blur-sm border border-line rounded-full p-1 hover:bg-[#FE277E]/20 transition-colors"
          aria-label={isSidebarCollapsed ? "Étendre le menu" : "Réduire le menu"}
        >
          {isSidebarCollapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </motion.aside>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-auto">
        {/* Header mobile */}
        <header className="md:hidden sticky top-0 z-10 border-b border-line bg-surface backdrop-blur-lg">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Link href="/dashboard" className="text-lg font-semibold">FriendsTyping</Link>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <button onClick={() => setMobileOpen((o) => !o)} aria-label="Menu" className="p-2 rounded-lg hover:bg-surface-2">
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </div>
          {mobileOpen && (
            <nav className="border-t border-line bg-nav backdrop-blur-lg p-3 space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-lg ${isActive(item.href) ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:bg-surface-2'}`}>
                  <item.icon size={18} /> {item.label}
                </Link>
              ))}
              <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-2">
                <LogOut size={18} /> Déconnexion
              </button>
            </nav>
          )}
        </header>

        {/* Contenu des pages */}
        <main className="flex-1 relative">
          {children}
        </main>
      </div>
      <InviteToasts />
      <ActivityAlerts />
      <MusicControl />
    </div>
  )
}