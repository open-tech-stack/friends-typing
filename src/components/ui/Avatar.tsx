import { cn } from '@/lib/utils'

const COLORS = ['#FE277E', '#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6']

/** Avatar : image du joueur, ou initiales sur une couleur stable dérivée de son nom. */
export default function Avatar({ name, src, size = 40, className }: { name: string; src?: string; size?: number; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?'
  const color = COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]
  const style = { width: size, height: size, fontSize: size * 0.38 }
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} style={style} className={cn('shrink-0 rounded-full object-cover ring-2 ring-white/20', className)} />
  }
  return (
    <span style={{ ...style, background: color }} aria-label={name} className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white/20', className)}>
      {initials}
    </span>
  )
}
