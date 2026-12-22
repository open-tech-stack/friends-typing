/** Indicateur de chargement et squelettes. */
export function Spinner({ size = 20 }: { size?: number }) {
  return <span role="status" aria-label="Chargement" style={{ width: size, height: size }} className="inline-block animate-spin rounded-full border-2 border-line-strong border-t-brand" />
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-surface-2 ${className}`} />
}

/** Squelette de page générique (affiché instantanément par les fichiers loading.tsx). */
export function PageSkeleton() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8" aria-busy="true">
      <Skeleton className="mb-6 h-9 w-64" />
      <div className="grid gap-4 md:grid-cols-3"><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div>
      <Skeleton className="mt-6 h-64" />
    </div>
  )
}
