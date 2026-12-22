import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import AnimatedBackground from "@/components/ui/AnimatedBackground";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider, themeInitScript } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import { SITE } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: 'swap'
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: 'swap'
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: { default: `${SITE.name} — Test de frappe, duels et compétitions de dactylographie`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.author.name, url: SITE.publisher.url }],
  creator: SITE.author.name,
  publisher: SITE.publisher.name,
  alternates: { canonical: "/" },
  formatDetection: { email: false, telephone: false, address: false },
  openGraph: {
    type: "website", locale: SITE.locale, url: SITE.url, siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`, description: SITE.description,
  },
  twitter: { card: "summary_large_image", title: `${SITE.name} — ${SITE.tagline}`, description: SITE.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "black-translucent" },
  // Vérification Search Console : renseigne NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (voir README)
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

/** Données structurées (schema.org) : site, éditeur et application web. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE.url}/#publisher`, name: SITE.publisher.name, url: SITE.publisher.url, email: SITE.contact.email, telephone: SITE.contact.phone,
      address: { "@type": "PostalAddress", addressLocality: SITE.contact.city, addressCountry: "BF" } },
    { "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: SITE.name, description: SITE.description, inLanguage: ["fr", "en"], publisher: { "@id": `${SITE.url}/#publisher` } },
    { "@type": "WebApplication", "@id": `${SITE.url}/#app`, name: SITE.name, url: SITE.url, description: SITE.description, applicationCategory: "EducationalApplication",
      operatingSystem: "Any", inLanguage: ["fr", "en"], offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@id": `${SITE.url}/#publisher` } },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#080b13" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${inter.variable} ${robotoMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ThemeProvider>
          <AnimatedBackground />
          <ToastProvider><AuthProvider>{children}</AuthProvider></ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}