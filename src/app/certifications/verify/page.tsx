'use client'

import { BadgeCheck, Search, XCircle } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Certificate } from '@/components/Certificate'
import { services } from '@/services'
import type { TR_Certificate } from '@/types/api'

function Verify() {
  const params = useSearchParams()
  const [code, setCode] = useState(params.get('code') ?? '')
  const [cert, setCert] = useState<TR_Certificate | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async (value: string) => {
    if (!value.trim()) return
    const r = await services.certifications.verify(value)
    setCert(r.success ? r.data : null)
    setError(r.success ? null : r.error)
  }

  useEffect(() => {
    const c = params.get('code')
    if (c) run(c)
  }, [params])

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 pt-24 text-white">
      <h1 className="mb-2 text-3xl font-bold">Vérifier un certificat</h1>
      <p className="mb-6 text-gray-400">Saisis le code figurant sur le certificat (ex. FT-7K2M9QX4AB).</p>
      <form onSubmit={(e) => { e.preventDefault(); run(code) }} className="mb-8 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="FT-XXXXXXXXXX"
          className="flex-1 rounded-lg border border-white/20 bg-transparent px-4 py-3 font-mono outline-none focus:ring-2 focus:ring-[#FE277E]" />
        <button className="flex items-center gap-2 rounded-lg bg-[#FE277E] px-4 text-white"><Search size={16} /> Vérifier</button>
      </form>
      {cert && (
        <>
          <p className="mb-4 flex items-center gap-2 text-green-400"><BadgeCheck size={18} /> Certificat authentique</p>
          <Certificate cert={cert} />
        </>
      )}
      {error && <p className="flex items-center gap-2 text-red-300"><XCircle size={18} /> {error}</p>}
    </div>
  )
}

export default function VerifyPage() {
  return <Suspense><Verify /></Suspense>
}
