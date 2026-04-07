import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'

export const metadata: Metadata = {
  title: 'Voltio — Presupuestos con IA para técnicos autónomos',
  description:
    'Genera presupuestos profesionales en 2 minutos. Para electricistas, fontaneros, aparejadores y técnicos autónomos en España.',
  keywords: ['presupuestos', 'electricista', 'fontanero', 'autónomo', 'IA', 'España'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
