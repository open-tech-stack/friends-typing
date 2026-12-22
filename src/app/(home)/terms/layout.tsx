import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Conditions d’utilisation',
  description: 'Conditions générales d’utilisation de FriendsTyping.',
  alternates: { canonical: '/terms' },
  openGraph: { title: 'Conditions d’utilisation', description: 'Conditions générales d’utilisation de FriendsTyping.', url: '/terms' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
