'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Link2, Music2, Plus, Trash2, Upload, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BUILTIN_TRACKS, useMusic } from '@/context/MusicContext'

/** Bouton flottant : réglage de la musique d'ambiance (morceaux intégrés, fichier ou lien perso). */
export default function MusicControl() {
  const m = useMusic()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const root = useRef<HTMLDivElement>(null)

  // Le panneau se ferme au clic en dehors et avec Échap
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={root} className="fixed bottom-4 right-4 z-40 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ duration: 0.2 }}
            className="mb-3 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-nav p-4 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold">Musique d&apos;ambiance</h3>
              <button onClick={() => m.setEnabled(!m.enabled)} className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${m.enabled ? 'bg-brand text-white' : 'bg-surface-2 text-muted'}`}>
                {m.enabled ? 'Activée' : 'Coupée'}
              </button>
            </div>
            <div className="mb-3 flex items-center gap-2 text-muted">
              {m.volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <input type="range" min={0} max={1} step={0.05} value={m.volume} onChange={(e) => m.setVolume(Number(e.target.value))} className="w-full accent-[#FE277E]" aria-label="Volume" />
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
              {BUILTIN_TRACKS.map((t) => (
                <button key={t.id} onClick={() => m.setTrack(t.id)} className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${m.trackId === t.id ? 'bg-brand/15 text-brand' : 'hover:bg-surface-2'}`}>
                  <span className="font-medium">{t.name}</span><span className="block text-xs text-muted">{t.description}</span>
                </button>
              ))}
              {m.custom.map((t) => (
                <div key={t.id} className={`flex items-center rounded-lg pr-2 ${m.trackId === t.id ? 'bg-brand/15 text-brand' : 'hover:bg-surface-2'}`}>
                  <button onClick={() => m.setTrack(t.id)} className="flex-1 px-3 py-2 text-left text-sm"><span className="font-medium">{t.name}</span><span className="block text-xs text-muted">{t.kind === 'file' ? 'Mon fichier' : 'Mon lien'}</span></button>
                  <button onClick={() => m.remove(t.id)} aria-label="Supprimer" className="p-1 text-muted hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <p className="mb-2 text-xs text-muted">Ajouter ma musique</p>
              <input ref={file} type="file" accept="audio/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { await m.addFile(f); setErr(null) } catch (x) { setErr((x as Error).message) } e.target.value = '' }} />
              <button onClick={() => file.current?.click()} className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-line py-2 text-sm hover:bg-surface-2"><Upload size={14} /> Importer un fichier</button>
              <div className="flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom" className="w-20 rounded-lg border border-line bg-transparent px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand/50" />
                <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… lien audio" className="min-w-0 flex-1 rounded-lg border border-line bg-transparent px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand/50" />
                <button aria-label="Ajouter le lien" onClick={() => { try { m.addUrl(name, url); setUrl(''); setName(''); setErr(null) } catch (x) { setErr((x as Error).message) } }} className="rounded-lg bg-surface-2 px-2 hover:bg-surface-3"><Plus size={16} /></button>
              </div>
              {err && <p className="mt-2 text-xs text-red-400">{err}</p>}
              <p className="mt-2 flex items-start gap-1 text-[11px] text-muted"><Link2 size={11} className="mt-0.5 shrink-0" />La musique se lance pendant les épreuves. Les fichiers restent sur cet appareil.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-label="Musique" className={`ml-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-nav shadow-lg backdrop-blur-xl transition-transform hover:scale-105 ${m.playing ? 'text-brand' : ''}`}>
        <Music2 size={20} className={m.playing ? 'animate-pulse' : ''} />
      </button>
    </div>
  )
}
