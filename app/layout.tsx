import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { RootProviders } from '@/components/RootProviders'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sistema Administrativo - Granjas La Caridad C.A.',
  description: 'Gestión de personal, asistencia, nómina y reportes',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/granjas_la_caridad_logo.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/granjas_la_caridad_logo.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/granjas_la_caridad_logo.png',
        type: 'image/png',
      },
    ],
    apple: '/granjas_la_caridad_logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`bg-background ${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">
        <RootProviders>
          {children}
        </RootProviders>
      </body>
    </html>
  )
}
