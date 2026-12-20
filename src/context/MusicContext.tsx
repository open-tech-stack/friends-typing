'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { addCustomFile, addCustomUrl, BUILTIN_TRACKS, type CustomTrack, engine, isBuiltin, listCustomTracks, removeCustomTrack, resolveTrackSrc } from '@/lib/audio'
import { services } from '@/services'
import { useAuth } from './AuthContext'

interface MusicCtx {
  enabled: boolean
  volume: number
  trackId: string
  custom: CustomTrack[]
  playing: boolean
  setEnabled: (v: boolean) => void
  setVolume: (v: number) => void
  setTrack: (id: string) => void
  addFile: (f: File) => Promise<void>
  addUrl: (name: string, url: string) => void
  remove: (id: string) => Promise<void>
  /** Musique de session (solo, duel, compétition) : `override` = morceau imposé par le créateur. */
  session: (active: boolean, override?: string) => void
  keyClick: () => void
  keySounds: boolean
}

const Ctx = createContext<MusicCtx | null>(null)
export const useMusic = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useMusic hors MusicProvider')
  return c
}

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const { userData, refresh } = useAuth()
  const pref = userData?.preferences.music
  const [enabled, setEnabledState] = useState(true)
  const [volume, setVolumeState] = useState(0.35)
  const [trackId, setTrackState] = useState('calm-pad')
  const [custom, setCustom] = useState<CustomTrack[]>([])
  const [active, setActive] = useState(false)
  const [override, setOverride] = useState<string | undefined>()
  const [playing, setPlaying] = useState(false)
  const reqId = useRef(0)

  useEffect(() => setCustom(listCustomTracks()), [])
  useEffect(() => {
    if (!pref) return
    setEnabledState(pref.enabled); setVolumeState(pref.volume); setTrackState(pref.trackId)
  }, [pref?.enabled, pref?.volume, pref?.trackId]) // eslint-disable-line react-hooks/exhaustive-deps

  const persist = useCallback(async (patch: Partial<{ enabled: boolean; volume: number; trackId: string }>) => {
    if (!userData) return
    await services.users.updatePreferences(userData.id, { music: { ...userData.preferences.music, ...patch } })
    await refresh()
  }, [userData, refresh])

  const effectiveTrack = override ?? trackId

  // Lecture : démarre/arrête selon session active + préférences
  useEffect(() => {
    const id = ++reqId.current
    if (!engine) return
    if (!active || !enabled) { engine.stop(); setPlaying(false); return }
    engine.setVolume(volume)
    ;(async () => {
      const src = isBuiltin(effectiveTrack) ? null : await resolveTrackSrc(effectiveTrack)
      if (id !== reqId.current) return
      // morceau perso introuvable : retombe sur la musique par défaut
      if (!isBuiltin(effectiveTrack) && !src) engine.play('calm-pad')
      else engine.play(effectiveTrack, src ?? undefined)
      setPlaying(true)
    })()
    return () => { engine?.stop() }
  }, [active, enabled, effectiveTrack]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { engine?.setVolume(volume) }, [volume])

  useEffect(() => {
    const unlock = () => engine?.unlock()
    window.addEventListener('keydown', unlock); window.addEventListener('pointerdown', unlock)
    return () => { window.removeEventListener('keydown', unlock); window.removeEventListener('pointerdown', unlock) }
  }, [])

  const value = useMemo<MusicCtx>(() => ({
    enabled, volume, trackId, custom, playing, keySounds: userData?.preferences.keyboardSounds ?? false,
    setEnabled: (v) => { setEnabledState(v); void persist({ enabled: v }) },
    setVolume: (v) => { setVolumeState(v); void persist({ volume: v }) },
    setTrack: (id) => { setTrackState(id); void persist({ trackId: id }) },
    addFile: async (f) => { const t = await addCustomFile(f); setCustom(listCustomTracks()); setTrackState(t.id); void persist({ trackId: t.id }) },
    addUrl: (name, url) => { const t = addCustomUrl(name, url); setCustom(listCustomTracks()); setTrackState(t.id); void persist({ trackId: t.id }) },
    remove: async (id) => { await removeCustomTrack(id); setCustom(listCustomTracks()); if (trackId === id) { setTrackState('calm-pad'); void persist({ trackId: 'calm-pad' }) } },
    session: (a, o) => { setActive(a); setOverride(a ? o : undefined) },
    keyClick: () => { if (userData?.preferences.keyboardSounds) engine?.click() },
  }), [enabled, volume, trackId, custom, playing, userData, persist])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Active la musique pendant que `active` est vrai (la touche pressée compte comme interaction pour le navigateur). */
export function useMusicSession(active: boolean, override?: string) {
  const { session } = useMusic()
  useEffect(() => {
    session(active, override)
    return () => session(false)
  }, [active, override]) // eslint-disable-line react-hooks/exhaustive-deps
}

export { BUILTIN_TRACKS }
