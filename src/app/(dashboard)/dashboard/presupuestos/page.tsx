'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { getUserPresupuestos } from '@/lib/firestore'
import type { Presupuesto, EstadoPresupuesto } from '@/lib/types'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Input from '@/components/ui/Input'

const ESTADOS: { value: EstadoPresupuesto | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'borrador', label: 'Borrador' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'aceptado', label: 'Aceptado' },
  { value: 'rechazado', label: 'Rechazado' },
]

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(ts: { toDate: () => Date }) {
  return ts.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

const PAGE_SIZE = 20

export default function PresupuestosPage() {
  const { user } = useAuth()
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<EstadoPresupuesto | 'todos'>('todos')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (!user) return
    getUserPresupuestos(user.uid).then((data) => {
      setPresupuestos(data)
      setLoading(false)
    })
  }, [user])

  const filtered = presupuestos.filter((p) => {
    const matchesSearch =
      !search ||
      p.cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
      String(p.numero).includes(search)
    const matchesEstado = filtroEstado === 'todos' || p.estado === filtroEstado
    return matchesSearch && matchesEstado
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-syne font-bold text-2xl text-text-primary">Presupuestos</h1>
        <Link
          href="/dashboard/nuevo"
          className="flex items-center gap-2 px-4 py-2 bg-amber text-bg-primary font-semibold rounded-xl text-sm hover:bg-amber-light transition-colors"
        >
          + Nuevo
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Buscar por cliente o número..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {ESTADOS.map((e) => (
            <button
              key={e.value}
              onClick={() => { setFiltroEstado(e.value); setPage(1) }}
              className={[
                'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                filtroEstado === e.value
                  ? 'bg-amber text-bg-primary'
                  : 'bg-bg-secondary text-text-muted border border-[rgba(245,166,35,0.1)] hover:border-amber/30',
              ].join(' ')}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <Card padding="none">
        {paginated.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-text-muted">No se encontraron presupuestos</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[rgba(240,238,232,0.06)]">
                    {['Nº', 'Cliente', 'Tipo trabajo', 'Total', 'Estado', 'Fecha', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-[rgba(240,238,232,0.04)] hover:bg-bg-tertiary/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-text-muted font-mono">#{p.numero}</td>
                      <td className="px-4 py-3 text-sm text-text-primary font-medium">{p.cliente.nombre}</td>
                      <td className="px-4 py-3 text-sm text-text-muted">{p.tipoTrabajo}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-text-primary">
                        {formatCurrency(p.total)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge estado={p.estado} />
                      </td>
                      <td className="px-4 py-3 text-sm text-text-muted">{formatDate(p.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/dashboard/presupuesto/${p.id}`}
                          className="text-xs text-amber hover:text-amber-light transition-colors"
                        >
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-[rgba(240,238,232,0.06)]">
                <p className="text-xs text-text-muted">
                  {filtered.length} presupuestos • Página {page} de {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-xs bg-bg-tertiary text-text-muted rounded-lg disabled:opacity-40 hover:text-text-primary transition-colors"
                  >
                    ← Anterior
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 text-xs bg-bg-tertiary text-text-muted rounded-lg disabled:opacity-40 hover:text-text-primary transition-colors"
                  >
                    Siguiente →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
