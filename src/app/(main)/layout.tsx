import type { Metadata } from 'next'
import AppShell from '@/components/AppShell'

/** Espace connecté : jamais indexé par les moteurs de recherche. */
export const metadata: Metadata = {
  title: { default: 'Mon espace', template: '%s | FriendsTyping' },
  robots: { index: false, follow: false, nocache: true },
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>
}
