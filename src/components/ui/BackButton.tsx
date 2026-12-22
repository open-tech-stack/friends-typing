'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

/** Bouton « Retour » : revient à l'écran précédent (ou à `href` si la page a été ouverte directement). */
export default function BackButton({ href, label = 'Retour', className = '' }: { href: string; label?: string; className?: string }) {
  const router = useRouter()
  return (
    <Link href={href} prefetch
      onClick={(e) => { if (typeof window !== 'undefined' && window.history.length > 1 && document.referrer.startsWith(window.location.origin)) { e.preventDefault(); router.back() } }}
      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted transition hover:bg-surface-2 hover:text-fg ${className}`}>
      <ArrowLeft size={16} /> {label}
    </Link>
  )
}
