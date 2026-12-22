/**
 * Fond aurore léger : dégradés radiaux statiques (aucun flou CSS ni animation continue, donc aucun coût GPU),
 * qui suivent automatiquement le thème via les variables --blob-*.
 */
export default function AnimatedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background: [
          'radial-gradient(48vw 48vw at -4vw -6vw, var(--blob-a), transparent 70%)',
          'radial-gradient(54vw 54vw at 104vw 34vh, var(--blob-b), transparent 70%)',
          'radial-gradient(40vw 40vw at 38vw 108vh, var(--blob-c), transparent 70%)',
          'linear-gradient(160deg, var(--bg) 0%, var(--bg-2) 100%)',
        ].join(','),
      }}>
      <div className="bg-grid" />
    </div>
  )
}
