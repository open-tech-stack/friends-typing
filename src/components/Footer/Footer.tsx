'use client'

import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Globe } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
  return (
    <motion.footer
      className="bg-surface backdrop-blur-lg border-t border-line"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      <div className="mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Email */}
          <motion.div 
            className="flex items-center justify-center md:justify-start"
            whileHover={{ scale: 1.05 }}
          >
            <Mail className="text-[#FE277E] mr-3" size={20} />
            <a href="mailto:tech00.02in@gmail.com" className="text-sm hover:text-[#FE277E] transition-colors">
              tech00.02in@gmail.com
            </a>
          </motion.div>

          {/* Téléphone */}
          <motion.div 
            className="flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            <Phone className="text-[#FE277E] mr-3" size={20} />
            <a href="tel:+22661780391" className="text-sm hover:text-[#FE277E] transition-colors">
              +226 61 78 03 91
            </a>
          </motion.div>

          {/* Adresse */}
          <motion.div 
            className="flex items-center justify-center md:justify-end"
            whileHover={{ scale: 1.05 }}
          >
            <MapPin className="text-[#FE277E] mr-3" size={20} />
            <span className="text-sm">Ouagadougou, Burkina Faso</span>
          </motion.div>
        </div>

        <nav className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted" aria-label="Pied de page">
          <Link href="/" className="hover:text-[#FE277E]">Accueil</Link>
          <Link href="/revision" className="hover:text-[#FE277E]">Guide du clavier</Link>
          <Link href="/about" className="hover:text-[#FE277E]">À propos</Link>
          <Link href="/contact" className="hover:text-[#FE277E]">Contact</Link>
          <Link href="/terms" className="hover:text-[#FE277E]">Conditions d&apos;utilisation</Link>
        </nav>

        <div className="mt-6 pt-6 border-t border-line flex flex-col items-center justify-between gap-2 text-center text-xs text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} FriendsTyping. Tous droits réservés.</span>
          <span className="flex items-center gap-1.5">
            <Globe size={12} />Un produit{' '}
            <a href="https://opennumeric.com" target="_blank" rel="noopener" className="font-medium text-[#FE277E] hover:underline">OpenNumeric — opennumeric.com</a>
            {' '}· Auteur : Nestor COMPAORE
          </span>
        </div>
      </div>
    </motion.footer>
  )
}