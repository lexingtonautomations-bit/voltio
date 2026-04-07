'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { getUserPresupuestos } from '@/lib/firestore'
import type { Presupuesto } from '@/lib/types'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(ts: { toDate: () => Date }) {
  return ts.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function DashboardPage() {
  const { user, userData } = useAuth()
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getUserPresupuestos(user.uid).then((data) => {
      setPresupuestos(data)
      setLoading(false)
    })
  }, [user])

  const total = presupuestos.length
  const enviados = presupuestos.filter((p) => p.estado === 'enviado').length
  const aceptados = presupuestos.filter((p) => p.estado === 'aceptado').length
  const tasa = total > 0 ? Math.round((aceptados / total) * 100) : 0
  const importeAceptado = presupuestos
    .filter((p) => p.estado === 'aceptado')
    .reduce((sum, p) => sum + p.total, 0)

  const recientes = presupuestos.slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-2xl text-text-primary">
            Hola, {userData?.nombre?.split(' ')[0]} 👋
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <Link
          href="/dashboard/nuevo"
          className="flex items-center gap-2 px-5 py-2.5 bg-amber text-bg-primary font-semibold rounded-xl hover:bg-amber-light transition-colors text-sm shadow-lg shadow-amber/20"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo presupuesto
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total presupuestos', value: total, color: 'text-text-primary' },
          { label: 'Enviados', value: enviados, color: 'text-blue-400' },
          { label: 'Aceptados', value: aceptados, color: 'text-green-400' },
          { label: 'Tasa aceptación', value: `${tasa}%`, color: 'text-amber' },
        ].map((m) => (
          <Card key={m.label} padding="md">
            <p className="text-text-muted text-xs mb-2">{m.label}</p>
            <p className={`font-syne font-bold text-3xl ${m.color}`}>{m.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="md">
        <p className="text-text-muted text-xs mb-2">Importe aceptado</p>
        <p className="font-syne font-bold text-3xl text-amber">{formatCurrency(importeAceptado)}</p>
      </Card>

      {/* Recent quotes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-syne font-semibold text-lg text-text-primary">Últimos presupuestos</h2>
          <Link href="/dashboard/presupuestos" className="text-sm text-amber hover:text-amber-light transition-colors">
            Ver todos →
          </Link>
        </div>

        {recientes.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-8">
              <p className="text-text-muted mb-4">Aún no tienes presupuestos</p>
              <Link
                href="/dashboard/nuevo"
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber text-bg-primary font-semibold rounded-xl text-sm hover:bg-amber-light transition-colors"
              >
                Crear el primero
              </Link>
            </div>
          </Card>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[rgba(240,238,232,0.06)]">
                    {['Nº', 'Cliente', 'Trabajo', 'Total', 'Estado', 'Fecha'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recientes.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-[rgba(240,238,232,0.04)] hover:bg-bg-tertiary/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-text-muted font-mono">#{p.numero}</td>
                      <td className="px-4 py-3 text-sm text-text-primary">{p.cliente.nombre}</td>
                      <td className="px-4 py-3 text-sm text-text-muted">{p.tipoTrabajo}</td>
                      <td className="px-4 py-3 text-sm font-medium text-text-primary">
                        {formatCurrency(p.total)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge estado={p.estado} />
                      </td>
                      <td className="px-4 py-3 text-sm text-text-muted">
                        {formatDate(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
