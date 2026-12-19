'use client'

import { ArrowLeft, Printer, Share2 } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Certificate } from '@/components/Certificate'
import { services } from '@/services'
import type { TR_Certificate } from '@/types/api'

export default function CertificatePage() {
  const { id } = useParams<{ id: string }>()
  const [cert, setCert] = useState<TR_Certificate | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    services.certifications.getById(id).then((r) => (r.success ? setCert(r.data) : setError(r.error)))
  }, [id])

  const share = async () => {
    if (!cert) return
    const url = `${location.origin}/certifications/verify?code=${cert.code}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Lien de vérification', url)
    }
  }

  if (error) return <div className="container mx-auto px-4 py-8"><p className="text-red-300">{error}</p></div>
  if (!cert) return <div className="container mx-auto px-4 py-8 text-gray-400">Chargement…</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-3 print:hidden">
        <Link href="/certifications" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"><ArrowLeft size={16} /> Retour</Link>
        <button onClick={share} className="ml-auto flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5">
          <Share2 size={16} /> {copied ? 'Lien copié !' : 'Copier le lien de vérification'}
        </button>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg bg-[#FE277E] px-3 py-2 text-sm text-white hover:bg-[#E21D6D]">
          <Printer size={16} /> Imprimer / PDF
        </button>
      </div>
      <Certificate cert={cert} />
    </div>
  )
}
