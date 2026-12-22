import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nouveau mot de passe',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer', // le jeton est dans l'URL : on ne le transmet jamais à un tiers
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
