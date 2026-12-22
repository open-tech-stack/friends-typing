import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Connexion',
  description: 'Connecte-toi à FriendsTyping avec ton pseudo ou ton e-mail pour retrouver tes statistiques, duels et compétitions.',
  alternates: { canonical: '/login' },
  openGraph: { title: 'Connexion', description: 'Connecte-toi à FriendsTyping avec ton pseudo ou ton e-mail pour retrouver tes statistiques, duels et compétitions.', url: '/login' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
