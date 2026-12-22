import type { Metadata } from 'next'
import { Clock, Swords, Trophy } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Choisir un mode', robots: { index: false } }

const MODES = [
  { href: '/typing-test/solo', icon: Clock, title: 'Solo', text: 'Entraîne-toi à ton rythme : 60 thèmes, durée libre, 1 à 5 paragraphes.', cta: 'Commencer', tone: 'text-sky-500' },
  { href: '/duel', icon: Swords, title: 'Duel', text: 'Défie un ami par nom, code ou email, ou lance un duel aléatoire.', cta: 'Défier', tone: 'text-brand' },
  { href: '/competitions', icon: Trophy, title: 'Compétitions', text: 'Rejoins un tournoi, grimpe au classement et gagne des points.', cta: 'Voir les compétitions', tone: 'text-amber-500' },
]

export default function TypingTestPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold">Choisis ton mode</h1>
      <p className="mb-8 text-muted">Les points les plus rentables viennent des duels contre de vrais joueurs et des compétitions.</p>
      <div className="grid gap-5 md:grid-cols-3">
        {MODES.map((m) => (
          <Link key={m.href} href={m.href} prefetch className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl">
            <m.icon className={`mb-4 ${m.tone}`} size={30} />
            <h2 className="mb-1 text-xl font-semibold">{m.title}</h2>
            <p className="mb-6 flex-1 text-sm text-muted">{m.text}</p>
            <span className="rounded-lg bg-brand py-2 text-center text-sm font-medium text-white transition group-hover:opacity-90">{m.cta}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
