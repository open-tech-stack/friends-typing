import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "À propos",
  description: 'Découvre la mission de FriendsTyping : rendre l’apprentissage de la dactylographie ludique grâce au jeu, aux duels et à la compétition saine.',
  alternates: { canonical: '/about' },
  openGraph: { title: "À propos", description: 'Découvre la mission de FriendsTyping : rendre l’apprentissage de la dactylographie ludique grâce au jeu, aux duels et à la compétition saine.', url: '/about' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
