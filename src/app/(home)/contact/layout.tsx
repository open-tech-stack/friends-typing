import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Une question, une suggestion ? Contacte l’équipe FriendsTyping (OpenNumeric, Ouagadougou, Burkina Faso).',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact', description: 'Une question, une suggestion ? Contacte l’équipe FriendsTyping (OpenNumeric, Ouagadougou, Burkina Faso).', url: '/contact' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
