import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '3TREE - Censimento Alberi',
  description: 'Fotografa e geolocalizza alberi per costruire una mappa arborea pubblica',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '3TREE',
  },
}

export const viewport: Viewport = {
  themeColor: '#2d5a27',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

// Script iniettato prima dell'idratazione per evitare flash del tema sbagliato
const themeInitScript = `
(function() {
  try {
    var prefs = JSON.parse(localStorage.getItem('3tree_ui_prefs') || '{}');
    var theme = prefs.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    var accent = prefs.accent;
    if (accent) document.documentElement.style.setProperty('--accent', accent);
  } catch(e) {}
})();
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it" className="h-full">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* Tema init — must be before any render to avoid FOUC */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${geist.className} h-full bg-stone-50 text-stone-900`}>
        {children}
      </body>
    </html>
  )
}
