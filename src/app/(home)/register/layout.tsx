import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Créer un compte gratuit',
  description: 'Crée ton compte FriendsTyping gratuitement : pseudo unique, code joueur, duels, compétitions et certifications.',
  alternates: { canonical: '/register' },
  openGraph: { title: 'Créer un compte gratuit', description: 'Crée ton compte FriendsTyping gratuitement : pseudo unique, code joueur, duels, compétitions et certifications.', url: '/register' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
