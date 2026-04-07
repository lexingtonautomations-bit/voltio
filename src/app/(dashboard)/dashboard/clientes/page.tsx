'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getClientes } from '@/lib/firestore'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

type ClienteRow = {
  nombre: string
  telefono: string
  email: string
  direccion: string
  totalPresupuestos: number
  totalAceptados: number
  importeTotal: number
  ultimoPresupuesto: { toDate: () => Date } | undefined
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

export default function ClientesPage() {
  const { user } = useAuth()
  const [clientes, setClientes] = useState<ClienteRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user) return
    getClientes(user.uid).then((data) => {
      setClientes(data as ClienteRow[])
      setLoading(false)
    })
  }, [user])

  const filtered = clientes.filter(
    (c) =>
      !search ||
      c.nombre.toLowerCase().includes(search.toLowerCase()) ||
      c.telefono.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  )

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
        <h1 className="font-syne font-bold text-2xl text-text-primary">Clientes</h1>
        <span className="text-sm text-text-muted">{filtered.length} cliente{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <Input
        placeholder="Buscar por nombre, teléfono o email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Card padding="none">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-text-muted">No se encontraron clientes</p>
            <p className="text-xs text-text-muted/60 mt-2">Los clientes se crean automáticamente al generar presupuestos</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(240,238,232,0.06)]">
                  {['Cliente', 'Contacto', 'Presupuestos', 'Aceptados', 'Importe total', 'Último'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-text-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr
                    key={i}
                    className="border-b border-[rgba(240,238,232,0.04)] hover:bg-bg-tertiary/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-dim border border-amber/20 flex items-center justify-center font-syne font-bold text-amber text-xs shrink-0">
                          {c.nombre.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-text-primary">{c.nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-text-muted space-y-0.5">
                        {c.telefono && <p>{c.telefono}</p>}
                        {c.email && <p>{c.email}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-primary">{c.totalPresupuestos}</td>
                    <td className="px-4 py-3 text-sm text-green-400">{c.totalAceptados}</td>
                    <td className="px-4 py-3 text-sm font-medium text-amber">{formatCurrency(c.importeTotal)}</td>
                    <td className="px-4 py-3 text-xs text-text-muted">
                      {c.ultimoPresupuesto
                        ? c.ultimoPresupuesto.toDate().toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                          })
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
