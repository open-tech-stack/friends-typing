/** Moteur audio : musiques d'ambiance générées en direct (WebAudio) + morceaux personnalisés. Aucun fichier à charger. */

export interface BuiltinTrack { id: string; name: string; description: string }
export const BUILTIN_TRACKS: BuiltinTrack[] = [
  { id: 'calm-pad', name: 'Aube douce', description: 'Nappes chaudes et lentes' },
  { id: 'soft-piano', name: 'Piano du soir', description: 'Notes de piano espacées' },
  { id: 'rain', name: 'Pluie légère', description: 'Pluie apaisante et drone grave' },
  { id: 'lofi', name: 'Lo-fi concentré', description: 'Accords feutrés et beat léger' },
  { id: 'cosmos', name: 'Cosmos', description: 'Drones spatiaux et cloches' },
  { id: 'flow', name: 'Flow', description: 'Arpèges fluides pour la vitesse' },
]

export interface CustomTrack { id: string; name: string; kind: 'file' | 'url'; url?: string }

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)
const PENTA = [0, 2, 4, 7, 9]

type Scheduler = (ctx: AudioContext, out: AudioNode, t: number, step: number) => void

interface TrackDef { bpm: number; steps: number; setup?: (ctx: AudioContext, out: AudioNode) => (() => void) | void; step: Scheduler }

function pad(ctx: AudioContext, out: AudioNode, t: number, notes: number[], dur: number, vol = 0.05) {
  for (const n of notes) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter()
    o.type = 'sawtooth'; o2.type = 'triangle'
    o.frequency.value = midi(n); o2.frequency.value = midi(n) * 1.004
    f.type = 'lowpass'; f.frequency.value = 900
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.35)
    g.gain.linearRampToValueAtTime(0.0001, t + dur)
    o.connect(f); o2.connect(f); f.connect(g); g.connect(out)
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1)
  }
}

function pluck(ctx: AudioContext, out: AudioNode, t: number, note: number, dur = 1.6, vol = 0.09, type: OscillatorType = 'triangle') {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.value = midi(note)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05)
}

function noiseBuffer(ctx: AudioContext, seconds = 2) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 }
  return buf
}

const CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 66]]
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

const TRACKS: Record<string, TrackDef> = {
  'calm-pad': { bpm: 30, steps: 4, step: (ctx, out, t, s) => pad(ctx, out, t, CHORDS[s % 4], 8.5) },
  'soft-piano': { bpm: 52, steps: 16, step: (ctx, out, t, s) => {
    if (s % 4 === 0) pluck(ctx, out, t, 45 + [0, -4, -7, -2][(s / 4) % 4], 3, 0.07)
    if (Math.random() < 0.55) pluck(ctx, out, t + Math.random() * 0.2, 69 + pick(PENTA) + (Math.random() < 0.3 ? 12 : 0), 2.6, 0.06)
  } },
  rain: { bpm: 20, steps: 4, setup: (ctx, out) => {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 3); src.loop = true
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 0.5
    const g = ctx.createGain(); g.gain.value = 0.55
    src.connect(f); f.connect(g); g.connect(out); src.start()
    return () => { try { src.stop() } catch {} }
  }, step: (ctx, out, t, s) => pad(ctx, out, t, [s % 2 ? 41 : 36], 6, 0.035) },
  lofi: { bpm: 72, steps: 16, step: (ctx, out, t, s) => {
    const beat = 60 / 72
    if (s % 16 === 0) pad(ctx, out, t, CHORDS[(s / 16 + Math.floor(t)) % 4 | 0], beat * 8, 0.04)
    if (s % 4 === 0) { // kick
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15)
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.25)
    }
    if (s % 2 === 1) { // hat
      const n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, 1); const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000
      const g = ctx.createGain(); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + 0.06)
    }
    if (Math.random() < 0.25) pluck(ctx, out, t, 69 + pick(PENTA), 1.2, 0.05)
  } },
  cosmos: { bpm: 24, steps: 4, step: (ctx, out, t, s) => {
    pad(ctx, out, t, [36 + (s % 2) * 7, 43 + (s % 2) * 5], 10, 0.05)
    for (let i = 0; i < 3; i++) pluck(ctx, out, t + 1 + Math.random() * 5, 84 + pick(PENTA), 4, 0.03, 'sine')
  } },
  flow: { bpm: 96, steps: 8, step: (ctx, out, t, s) => {
    const chord = CHORDS[Math.floor(t / 4) % 4]
    pluck(ctx, out, t, chord[s % 4] + 12 + (s >= 4 ? 12 : 0), 0.9, 0.05, 'sine')
  } },
}

class Engine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private cleanup: (() => void) | null = null
  private audioEl: HTMLAudioElement | null = null
  private volume = 0.35
  private currentId: string | null = null

  private ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      this.master = this.ctx.createGain()
      const delay = this.ctx.createDelay(1); delay.delayTime.value = 0.32
      const fb = this.ctx.createGain(); fb.gain.value = 0.35
      const wet = this.ctx.createGain(); wet.gain.value = 0.3
      this.master.connect(this.ctx.destination)
      this.master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return { ctx: this.ctx, master: this.master! }
  }

  get playingId() { return this.currentId }

  /** À appeler lors d'un geste utilisateur : lève la suspension imposée par le navigateur. */
  unlock() {
    if (this.ctx?.state === 'suspended') void this.ctx.resume()
    void this.audioEl?.play().catch(() => {})
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v))
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1)
    if (this.audioEl) this.audioEl.volume = this.volume
  }

  /** `src` : URL résolue pour les morceaux personnalisés (fichier local ou lien). */
  play(trackId: string, src?: string) {
    this.stop(true)
    this.currentId = trackId
    if (src) {
      const a = new Audio(src); a.loop = true; a.volume = this.volume; a.crossOrigin = 'anonymous'
      void a.play().catch(() => {})
      this.audioEl = a
      return
    }
    const def = TRACKS[trackId] ?? TRACKS['calm-pad']
    const { ctx, master } = this.ensure()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(0.0001, ctx.currentTime)
    master.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 1.5)
    this.cleanup = def.setup?.(ctx, master) ?? null
    const stepDur = 60 / def.bpm / (def.steps >= 8 ? 4 : 1)
    let step = 0
    let next = ctx.currentTime + 0.1
    const tick = () => {
      while (next < ctx.currentTime + 0.6) { def.step(ctx, master, next, step % (def.steps * 64)); step++; next += stepDur }
    }
    tick()
    this.timer = window.setInterval(tick, 150)
  }

  stop(immediate = false) {
    if (this.timer) { clearInterval(this.timer); this.timer = null }
    this.cleanup?.(); this.cleanup = null
    if (this.audioEl) { const a = this.audioEl; this.audioEl = null; a.pause(); a.src = '' }
    if (this.ctx && this.master) {
      const t = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(t)
      this.master.gain.setTargetAtTime(0.0001, t, immediate ? 0.02 : 0.4)
    }
    this.currentId = null
  }

  /** Petit clic de touche feutré. */
  click() {
    const { ctx } = this.ensure()
    const n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, 0.2)
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 500
    const g = ctx.createGain(); const t = ctx.currentTime
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
    n.connect(f); f.connect(g); g.connect(ctx.destination); n.start(t); n.stop(t + 0.05)
  }
}

export const engine = typeof window === 'undefined' ? (null as unknown as Engine) : new Engine()

// ---------- Morceaux personnalisés (IndexedDB pour les fichiers, localStorage pour les liens) ----------
const DB_NAME = 'ft-audio'
const META_KEY = 'ft:custom-tracks'

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('blobs')
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

export function listCustomTracks(): CustomTrack[] {
  try { return JSON.parse(localStorage.getItem(META_KEY) ?? '[]') } catch { return [] }
}
const saveMeta = (l: CustomTrack[]) => { try { localStorage.setItem(META_KEY, JSON.stringify(l)) } catch {} }

export async function addCustomFile(file: File): Promise<CustomTrack> {
  if (!file.type.startsWith('audio/')) throw new Error('Choisis un fichier audio (mp3, wav, ogg, m4a…)')
  if (file.size > 25 * 1024 * 1024) throw new Error('Fichier trop volumineux (25 Mo maximum)')
  const id = `custom:${crypto.randomUUID()}`
  const db = await idb()
  await new Promise<void>((res, rej) => { const tx = db.transaction('blobs', 'readwrite'); tx.objectStore('blobs').put(file, id); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error) })
  const t: CustomTrack = { id, name: file.name.replace(/\.[^.]+$/, '').slice(0, 40), kind: 'file' }
  saveMeta([...listCustomTracks(), t])
  return t
}

export function addCustomUrl(name: string, url: string): CustomTrack {
  if (!/^https?:\/\//i.test(url)) throw new Error('Le lien doit commencer par http:// ou https://')
  const t: CustomTrack = { id: `url:${url}`, name: (name || 'Mon morceau').slice(0, 40), kind: 'url', url }
  saveMeta([...listCustomTracks().filter((x) => x.id !== t.id), t])
  return t
}

export async function removeCustomTrack(id: string) {
  saveMeta(listCustomTracks().filter((t) => t.id !== id))
  if (id.startsWith('custom:')) {
    const db = await idb()
    await new Promise<void>((res) => { const tx = db.transaction('blobs', 'readwrite'); tx.objectStore('blobs').delete(id); tx.oncomplete = () => res() })
  }
}

/** Résout un identifiant de morceau en URL jouable (null = morceau généré). */
export async function resolveTrackSrc(id: string): Promise<string | null> {
  if (id.startsWith('url:')) return id.slice(4)
  if (!id.startsWith('custom:')) return null
  const db = await idb()
  const blob = await new Promise<Blob | undefined>((res) => { const r = db.transaction('blobs').objectStore('blobs').get(id); r.onsuccess = () => res(r.result as Blob | undefined) })
  return blob ? URL.createObjectURL(blob) : null
}

export const isBuiltin = (id: string) => BUILTIN_TRACKS.some((t) => t.id === id)
