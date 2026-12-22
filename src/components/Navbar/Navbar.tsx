'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import AnimatedButton from '@/components/ui/AnimatedButton'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { usePathname } from 'next/navigation'
import { Menu, X, Home, Info, Mail, BookOpen, Sparkles } from 'lucide-react'

const LINKS = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/#fonctionnalites', label: 'Fonctionnalités', icon: Sparkles },
  { href: '/revision', label: 'Guide du clavier', icon: BookOpen },
  { href: '/about', label: 'À propos', icon: Info },
  { href: '/contact', label: 'Contact', icon: Mail },
]

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const isActive = (href: string) => href === '/' ? pathname === '/' : !href.includes('#') && (pathname === href || pathname.startsWith(href + '/'))

  return (
    <motion.header 
      className="fixed top-0 left-0 right-0 z-50 border-line bg-surface backdrop-blur-lg shadow-sm"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mx-auto px-4 w-full max-w-7xl">
        <div className="flex justify-between items-center h-18">

          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center h-full">
            <div className="relative w-32 h-10">
              <Image 
                src="/images/tr01.png" 
                alt="FriendsTyping" 
                width={60}
                height={60}
                className="object-contain"
                priority
              />
            </div>
          </Link>

          {/* Navigation desktop */}
          <nav className="hidden md:flex items-center space-x-1" aria-label="Navigation principale">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive(l.href) ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:text-[#FE277E] hover:bg-surface-2'}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Bouton connexion */}
          <div className="flex items-center space-x-3">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link href="/login" passHref>
              <AnimatedButton variant="outline" size="default" className="text-sm sm:text-base">
                Connexion
              </AnimatedButton>
            </Link>
            
            {/* Menu mobile */}
            <button aria-label="Menu" aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-muted hover:text-fg focus:outline-none"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {mobileMenuOpen && (
          <motion.div 
            className="md:hidden py-4 space-y-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMobileMenuOpen(false)} aria-current={isActive(l.href) ? 'page' : undefined}
                className={`flex items-center rounded-md px-3 py-2 text-base font-medium hover:bg-surface-2 ${isActive(l.href) ? 'bg-[#FE277E]/10 text-[#FE277E]' : 'hover:text-[#FE277E]'}`}>
                <l.icon className="mr-2" size={18} /> {l.label}
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    </motion.header>
  )
}