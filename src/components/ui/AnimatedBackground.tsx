'use client'

/** Fond aurore animé en CSS : suit automatiquement le thème via les variables --blob-*. */
export default function AnimatedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: 'linear-gradient(160deg, var(--bg) 0%, var(--bg-2) 100%)' }}>
      <div className="bg-grid" />
      <div className="bg-blob" style={{ width: '46vw', height: '46vw', left: '-8vw', top: '-12vw', background: 'var(--blob-a)', animation: 'drift-a 26s ease-in-out infinite' }} />
      <div className="bg-blob" style={{ width: '52vw', height: '52vw', right: '-14vw', top: '18vh', background: 'var(--blob-b)', animation: 'drift-b 32s ease-in-out infinite' }} />
      <div className="bg-blob" style={{ width: '38vw', height: '38vw', left: '28vw', bottom: '-16vw', background: 'var(--blob-c)', animation: 'drift-c 38s ease-in-out infinite' }} />
    </div>
  )
}
