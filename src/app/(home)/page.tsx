import { ArrowRight, Award, BookOpen, Keyboard, Music2, Swords, Trophy, UserPlus, Zap, Languages, Target } from 'lucide-react'
import Link from 'next/link'

const FEATURES = [
  { icon: Keyboard, title: 'Test de frappe', text: 'Mesure ta vitesse (MPM) et ta précision sur des textes de 1 à 5 paragraphes, avec un minuteur réaliste réglé selon la longueur du texte.', href: '/register' },
  { icon: Swords, title: 'Duels', text: 'Défie un ami par son pseudo, son code joueur ou son e-mail, ou lance un duel aléatoire contre un vrai joueur.', href: '/register' },
  { icon: Trophy, title: 'Compétitions', text: 'Inscris-toi à des compétitions en direct, reçois un rappel avant le départ et grimpe au classement.', href: '/register' },
  { icon: Award, title: 'Certifications', text: 'Bronze, Argent, Or, Platine : un niveau se mérite par la vitesse, la précision, les victoires et les points.', href: '/register' },
  { icon: Languages, title: '60 thèmes, 2 langues', text: 'Technologie, science, histoire, nature… des textes longs en français et en anglais pour ne jamais t’ennuyer.', href: '/revision' },
  { icon: Music2, title: 'Ambiance sonore', text: 'Musiques douces, sons de touches, et tes propres morceaux pour rester concentré.', href: '/about' },
]

const STEPS = [
  { icon: UserPlus, title: 'Crée ton compte', text: 'Un pseudo unique, un code joueur personnel : prêt en moins d’une minute.' },
  { icon: Target, title: 'Entraîne-toi', text: 'Fais un test solo pour connaître ton niveau de départ et suivre ta progression.' },
  { icon: Zap, title: 'Affronte les autres', text: 'Duels et compétitions rapportent des points qui font monter ton rang.' },
]

export default function Landing() {
  return (
    <div className="relative w-full pt-[72px]">
      <section className="container mx-auto px-4 py-16 text-center md:py-24">
        <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-xs text-muted">
          <span className="h-2 w-2 rounded-full bg-[#FE277E]" /> Jeu de dactylographie en ligne · gratuit
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
          Améliore ta <span className="text-[#FE277E]">vitesse de frappe</span> en jouant avec tes amis
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          Teste-toi, défie tes amis en duel, participe à des compétitions en direct et décroche des certifications. 60 thèmes en français et en anglais.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FE277E] to-[#3B556D] px-8 py-3.5 text-lg font-medium text-white shadow-lg transition hover:shadow-[#FE277E]/40">
            Commencer gratuitement <ArrowRight size={20} />
          </Link>
          <Link href="/login" className="inline-flex items-center rounded-full border border-[#3B556D] px-8 py-3.5 text-lg font-medium transition hover:bg-[#3B556D]/10">J&apos;ai déjà un compte</Link>
        </div>
        <dl className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[['60', 'thèmes'], ['2', 'langues'], ['4', 'niveaux de certification'], ['100 %', 'gratuit']].map(([v, l]) => (
            <div key={l} className="rounded-2xl border border-line bg-surface p-4">
              <dt className="text-2xl font-bold text-[#FE277E]">{v}</dt><dd className="text-xs text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="fonctionnalites" className="container mx-auto scroll-mt-24 px-4 py-12">
        <h2 className="mb-2 text-center text-3xl font-bold">Tout pour progresser, <span className="text-[#FE277E]">en t&apos;amusant</span></h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-muted">Une seule application pour t’entraîner, te mesurer aux autres et prouver ton niveau.</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text, href }) => (
            <Link key={title} href={href} className="group rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-[#FE277E]/50 hover:shadow-lg">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FE277E]/10 text-[#FE277E]"><Icon size={24} /></span>
              <h3 className="mb-1 text-lg font-semibold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <h2 className="mb-10 text-center text-3xl font-bold">Comment ça marche</h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-2xl border border-line bg-surface p-6">
              <span className="absolute -top-3 left-6 rounded-full bg-[#FE277E] px-3 py-0.5 text-xs font-semibold text-white">Étape {i + 1}</span>
              <Icon className="mb-3 text-[#3B556D] dark:text-[#9fb4c7]" size={28} />
              <h3 className="mb-1 font-semibold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container mx-auto px-4 pb-20 pt-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-line bg-surface p-8 text-center md:p-12">
          <BookOpen className="mx-auto mb-3 text-[#FE277E]" size={32} />
          <h2 className="text-2xl font-bold">Pas encore à l&apos;aise avec le clavier ?</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">Consulte notre guide : dispositions AZERTY/QWERTY, position des doigts et techniques de frappe.</p>
          <Link href="/revision" className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#3B556D] px-6 py-2.5 font-medium transition hover:bg-[#3B556D]/10">Ouvrir le guide du clavier <ArrowRight size={18} /></Link>
        </div>
      </section>
    </div>
  )
}
