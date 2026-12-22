/** Identité et URL publiques du site : source unique pour le SEO (métadonnées, sitemap, JSON-LD). */
const fromEnv = process.env.NEXT_PUBLIC_APP_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined)
  ?? 'http://localhost:3000'

export const SITE = {
  name: 'FriendsTyping',
  tagline: 'Entraîne-toi, défie tes amis, deviens le plus rapide au clavier',
  description:
    'FriendsTyping : le jeu de dactylographie en ligne. Teste ta vitesse de frappe (MPM), affronte tes amis en duel, participe à des compétitions en direct et décroche des certifications. 60 thèmes en français et en anglais.',
  url: fromEnv.replace(/\/+$/, ''),
  locale: 'fr_FR',
  keywords: [
    'dactylographie', 'vitesse de frappe', 'test de frappe', 'typing test', 'jeu de frappe', 'apprendre à taper au clavier',
    'MPM', 'mots par minute', 'duel de frappe', 'compétition de frappe', 'certification dactylographie', 'typing race',
  ],
  author: { name: 'Nestor COMPAORE', email: 'tech00.02in@gmail.com' },
  publisher: { name: 'OpenNumeric', url: 'https://opennumeric.com' },
  contact: { email: 'tech00.02in@gmail.com', phone: '+226 61 78 03 91', city: 'Ouagadougou', country: 'Burkina Faso' },
} as const

export const absoluteUrl = (path = '/') => `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`

/** Pages publiques indexables (utilisé par le sitemap). */
export const PUBLIC_PAGES: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/revision', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/register', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/login', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
]
