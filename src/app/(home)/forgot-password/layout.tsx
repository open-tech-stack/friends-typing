import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mot de passe oublié',
  description: 'Recevoir un lien de réinitialisation de mot de passe par e-mail.',
  alternates: { canonical: '/forgot-password' },
  openGraph: { title: 'Mot de passe oublié', description: 'Recevoir un lien de réinitialisation de mot de passe par e-mail.', url: '/forgot-password' },
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
