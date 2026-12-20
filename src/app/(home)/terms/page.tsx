import Link from 'next/link'

export const metadata = { title: "Conditions d'utilisation — TypeRace" }

const SECTIONS: [string, string][] = [
  ['Le service', "TypeRace est une plateforme d'entraînement et de compétition à la frappe : tests solo, duels et compétitions. Elle est fournie gratuitement et peut évoluer."],
  ['Ton compte', "Tu es responsable de ton mot de passe. Ton nom d'utilisateur et ton code joueur (TR-XXXXXX) sont publics : ils servent à te défier mais ne donnent jamais accès à ton compte. Ton email n'est jamais montré aux autres joueurs."],
  ['Fair-play', "Les scores doivent refléter une frappe réelle. L'usage de scripts, de macros ou de toute méthode automatisant la saisie est interdit ; les résultats suspects peuvent être invalidés et les comptes concernés suspendus."],
  ['Contenus', 'Tu es responsable des musiques et des fichiers que tu ajoutes : ils restent sur ton appareil et ne doivent pas enfreindre les droits de tiers.'],
  ['Données', "Nous conservons uniquement les informations nécessaires au service (profil, statistiques, historique). Tu peux modifier ton profil ou supprimer ton compte à tout moment depuis les paramètres."],
  ['Contact', 'Une question ? Écris-nous depuis la page Contact.'],
]

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">Conditions d&apos;utilisation</h1>
      <p className="mt-2 text-muted">Version simple et lisible — dernière mise à jour : décembre 2026.</p>
      <div className="mt-8 space-y-6">
        {SECTIONS.map(([title, text]) => (
          <section key={title} className="rounded-xl border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </section>
        ))}
      </div>
      <Link href="/register" className="mt-8 inline-block font-medium text-[#FE277E] hover:underline">← Retour à l&apos;inscription</Link>
    </main>
  )
}
