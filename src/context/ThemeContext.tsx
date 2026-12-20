'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
const KEY = 'ft:theme'

interface ThemeCtx { mode: ThemeMode; resolved: 'light' | 'dark'; setMode: (m: ThemeMode) => void; animations: boolean; setAnimations: (v: boolean) => void }
const Ctx = createContext<ThemeCtx | null>(null)

export const useTheme = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTheme hors ThemeProvider')
  return c
}

const systemDark = () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches

/** Script injecté dans <head> : applique le thème avant le premier rendu (aucun flash). */
export const themeInitScript = `(function(){try{var m=localStorage.getItem('${KEY}')||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';if(localStorage.getItem('ft:anim')==='0')document.documentElement.classList.add('no-anim')}catch(e){}})()`

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [resolved, setResolved] = useState<'light' | 'dark'>('light')
  const [animations, setAnim] = useState(true)

  const apply = useCallback((m: ThemeMode, fade: boolean) => {
    const r = m === 'system' ? (systemDark() ? 'dark' : 'light') : m
    const el = document.documentElement
    if (fade) { el.classList.add('theme-fade'); setTimeout(() => el.classList.remove('theme-fade'), 450) }
    el.dataset.theme = r
    setResolved(r)
  }, [])

  useEffect(() => {
    let m: ThemeMode = 'system'
    try { m = (localStorage.getItem(KEY) as ThemeMode) || 'system'; setAnim(localStorage.getItem('ft:anim') !== '0') } catch {}
    setModeState(m)
    apply(m, false)
  }, [apply])

  // Mode « système » : suit le changement de préférence de l'OS en direct
  useEffect(() => {
    if (mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => apply('system', true)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [mode, apply])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    try { localStorage.setItem(KEY, m) } catch {}
    apply(m, true)
  }, [apply])

  const setAnimations = useCallback((v: boolean) => {
    setAnim(v)
    try { localStorage.setItem('ft:anim', v ? '1' : '0') } catch {}
    document.documentElement.classList.toggle('no-anim', !v)
  }, [])

  const value = useMemo(() => ({ mode, resolved, setMode, animations, setAnimations }), [mode, resolved, setMode, animations, setAnimations])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
