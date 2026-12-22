import type { MetadataRoute } from 'next'
import { absoluteUrl, SITE } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      // Espace connecté, API et pages privées : jamais indexés
      disallow: ['/dashboard', '/profile', '/settings', '/duel', '/competitions', '/typing-test', '/certifications', '/reset-password', '/forgot-password'],
    }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: SITE.url,
  }
}
