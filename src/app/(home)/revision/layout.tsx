import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Guide du clavier : dispositions et technique de frappe',
  description: 'Dispositions AZERTY, QWERTY, QWERTZ, DVORAK, position des doigts et techniques pour taper plus vite et sans regarder le clavier.',
  alternates: { canonical: '/revision' },
  openGraph: { title: 'Guide du clavier : dispositions et technique de frappe', description: 'Dispositions AZERTY, QWERTY, QWERTZ, DVORAK, position des doigts et techniques pour taper plus vite et sans regarder le clavier.', url: '/revision' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
