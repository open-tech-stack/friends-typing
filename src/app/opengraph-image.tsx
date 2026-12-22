import { ImageResponse } from 'next/og'
import { SITE } from '@/lib/site'

export const alt = `${SITE.name} — ${SITE.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Image de partage (WhatsApp, Facebook, LinkedIn, X…) générée sans fichier statique. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: 'linear-gradient(135deg,#080b13 0%,#1b2433 60%,#3B556D 100%)', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 24, background: '#FE277E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 800 }}>F</div>
          <div style={{ fontSize: 72, fontWeight: 800 }}>{SITE.name}</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 48, fontWeight: 700, lineHeight: 1.2, maxWidth: 980 }}>{SITE.tagline}</div>
        <div style={{ marginTop: 32, fontSize: 30, color: '#c7cbd6' }}>Test de frappe · Duels · Compétitions · Certifications</div>
      </div>
    ),
    size,
  )
}
