'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createPresupuesto } from '@/lib/firestore'
import type { ClienteData, Partida, PresupuestoGenerado } from '@/lib/types'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

interface Props {
  clienteData: ClienteData
  tipoTrabajo: string
  transcripcion: string
  fotosUrls: string[]
  notas: string
  onNext: (presupuestoId: string) => void
  onBack: () => void
}

const LOADING_MESSAGES = [
  'Consultando tus tarifas...',
  'Analizando el trabajo...',
  'Estimando materiales...',
  'Calculando mano de obra...',
  'Generando presupuesto profesional...',
]

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

export default function Step3IA({
  clienteData,
  tipoTrabajo,
  transcripcion,
  fotosUrls,
  notas,
  onNext,
  onBack,
}: Props) {
  const { user } = useAuth()
  const [status, setStatus] = useState<'loading' | 'editing' | 'saving' | 'error'>('loading')
  const [loadingMsg, setLoadingMsg] = useState(0)
  const [presupuesto, setPresupuesto] = useState<PresupuestoGenerado | null>(null)
  const [error, setError] = useState('')

  const generatePresupuesto = useCallback(async () => {
    if (!user) return
    setStatus('loading')
    setError('')

    try {
      const token = await user.getIdToken()
      const res = await fetch('/api/generar-presupuesto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clienteData,
          tipoTrabajo,
          transcripcion,
          fotosUrls,
          notas,
        }),
      })
      if (!res.ok) throw new Error('Error al generar el presupuesto')
      const data: PresupuestoGenerado = await res.json()
      setPresupuesto(data)
      setStatus('editing')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
      setStatus('error')
    }
  }, [user, clienteData, tipoTrabajo, transcripcion, fotosUrls, notas])

  useEffect(() => {
    generatePresupuesto()
  }, [generatePresupuesto])

  // Rotate loading messages
  useEffect(() => {
    if (status !== 'loading') return
    const interval = setInterval(() => {
      setLoadingMsg((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 1500)
    return () => clearInterval(interval)
  }, [status])

  // Derived totals
  function recalculate(partidas: Partida[], horas: number, precioH: number) {
    const totalManoObra = horas * precioH
    const subtotal = partidas.reduce((s, p) => s + p.total, 0) + totalManoObra
    const iva = subtotal * 0.21
    const total = subtotal + iva
    return { totalManoObra, subtotal, iva, total }
  }

  function updatePartida(i: number, field: keyof Partida, value: string | number) {
    if (!presupuesto) return
    const updated = presupuesto.partidas.map((p, idx) => {
      if (idx !== i) return p
      const newPartida = { ...p, [field]: value }
      if (field === 'unidades' || field === 'precioUnit') {
        newPartida.total = Number(newPartida.unidades) * Number(newPartida.precioUnit)
      }
      return newPartida
    })
    const calcs = recalculate(updated, presupuesto.horasManoObra, presupuesto.precioHora)
    setPresupuesto({ ...presupuesto, partidas: updated, ...calcs })
  }

  function addPartida() {
    if (!presupuesto) return
    const newPartidas = [
      ...presupuesto.partidas,
      { descripcion: '', unidades: 1, precioUnit: 0, total: 0 },
    ]
    const calcs = recalculate(newPartidas, presupuesto.horasManoObra, presupuesto.precioHora)
    setPresupuesto({ ...presupuesto, partidas: newPartidas, ...calcs })
  }

  function removePartida(i: number) {
    if (!presupuesto) return
    const newPartidas = presupuesto.partidas.filter((_, idx) => idx !== i)
    const calcs = recalculate(newPartidas, presupuesto.horasManoObra, presupuesto.precioHora)
    setPresupuesto({ ...presupuesto, partidas: newPartidas, ...calcs })
  }

  function updateManoObra(horas: number, precio: number) {
    if (!presupuesto) return
    const calcs = recalculate(presupuesto.partidas, horas, precio)
    setPresupuesto({
      ...presupuesto,
      horasManoObra: horas,
      precioHora: precio,
      ...calcs,
    })
  }

  async function handleSave() {
    if (!presupuesto || !user) return
    setStatus('saving')
    const id = await createPresupuesto(user.uid, {
      estado: 'borrador',
      cliente: clienteData,
      tipoTrabajo,
      descripcionVoz: transcripcion,
      fotosUrls,
      ...presupuesto,
    })
    onNext(id)
  }

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-amber/20 border-t-amber animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">⚡</span>
          </div>
        </div>
        <div className="text-center">
          <p className="font-syne font-semibold text-text-primary text-lg mb-1">Generando presupuesto</p>
          <p className="text-text-muted text-sm animate-pulse">{LOADING_MESSAGES[loadingMsg]}</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
          <span className="text-red-400 text-xl">!</span>
        </div>
        <p className="text-text-primary font-medium">Error al generar el presupuesto</p>
        <p className="text-text-muted text-sm">{error}</p>
        <div className="flex gap-3 justify-center">
          <Button variant="ghost" onClick={onBack}>← Atrás</Button>
          <Button onClick={generatePresupuesto}>Reintentar</Button>
        </div>
      </div>
    )
  }

  if (!presupuesto) return null

  return (
    <div className="space-y-6">
      <p className="text-sm text-text-muted">
        Revisa y ajusta el presupuesto generado por la IA. Todos los valores son editables.
      </p>

      {/* Partidas table */}
      <Card padding="none">
        <div className="p-4 border-b border-[rgba(240,238,232,0.06)] flex items-center justify-between">
          <h3 className="font-syne font-semibold text-text-primary text-sm">Partidas</h3>
          <Button variant="ghost" size="sm" onClick={addPartida}>+ Añadir partida</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(240,238,232,0.06)]">
                <th className="px-4 py-2 text-left text-xs text-text-muted">Descripción</th>
                <th className="px-4 py-2 text-left text-xs text-text-muted w-20">Uds.</th>
                <th className="px-4 py-2 text-left text-xs text-text-muted w-28">P. unit.</th>
                <th className="px-4 py-2 text-left text-xs text-text-muted w-28">Total</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {presupuesto.partidas.map((p, i) => (
                <tr key={i} className="border-b border-[rgba(240,238,232,0.04)]">
                  <td className="px-4 py-2">
                    <input
                      value={p.descripcion}
                      onChange={(e) => updatePartida(i, 'descripcion', e.target.value)}
                      className="w-full bg-transparent text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-amber/30 rounded px-1"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={p.unidades}
                      onChange={(e) => updatePartida(i, 'unidades', Number(e.target.value))}
                      className="w-16 bg-transparent text-sm text-text-muted focus:outline-none focus:ring-1 focus:ring-amber/30 rounded px-1"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={p.precioUnit}
                      onChange={(e) => updatePartida(i, 'precioUnit', Number(e.target.value))}
                      className="w-24 bg-transparent text-sm text-text-muted focus:outline-none focus:ring-1 focus:ring-amber/30 rounded px-1"
                    />
                  </td>
                  <td className="px-4 py-2 text-sm font-medium text-text-primary">
                    {formatCurrency(p.total)}
                  </td>
                  <td className="px-2 py-2">
                    <button
                      onClick={() => removePartida(i)}
                      className="text-red-400/50 hover:text-red-400 transition-colors text-sm"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mano de obra */}
        <div className="px-4 py-3 border-t border-[rgba(240,238,232,0.06)] bg-bg-tertiary/30 flex items-center gap-4">
          <span className="text-sm text-text-muted shrink-0">Mano de obra</span>
          <input
            type="number"
            value={presupuesto.horasManoObra}
            onChange={(e) => updateManoObra(Number(e.target.value), presupuesto.precioHora)}
            className="w-16 bg-bg-tertiary border border-[rgba(245,166,35,0.15)] text-sm text-text-muted rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber/30"
          />
          <span className="text-sm text-text-muted">h ×</span>
          <input
            type="number"
            value={presupuesto.precioHora}
            onChange={(e) => updateManoObra(presupuesto.horasManoObra, Number(e.target.value))}
            className="w-20 bg-bg-tertiary border border-[rgba(245,166,35,0.15)] text-sm text-text-muted rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber/30"
          />
          <span className="text-sm text-text-muted">€/h =</span>
          <span className="text-sm font-medium text-text-primary">{formatCurrency(presupuesto.totalManoObra)}</span>
        </div>

        {/* Totals */}
        <div className="p-4 border-t border-[rgba(240,238,232,0.06)]">
          <div className="flex justify-end">
            <div className="space-y-1.5 w-52">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Subtotal</span>
                <span className="text-text-primary">{formatCurrency(presupuesto.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">IVA (21%)</span>
                <span className="text-text-primary">{formatCurrency(presupuesto.iva)}</span>
              </div>
              <div className="flex justify-between border-t border-[rgba(240,238,232,0.08)] pt-2">
                <span className="font-syne font-bold text-text-primary">Total</span>
                <span className="font-syne font-bold text-xl text-amber">{formatCurrency(presupuesto.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {presupuesto.notas && (
        <Card>
          <p className="text-xs text-text-muted font-medium uppercase tracking-wide mb-2">Notas de la IA</p>
          <p className="text-sm text-text-muted leading-relaxed">{presupuesto.notas}</p>
        </Card>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>← Atrás</Button>
        <Button onClick={handleSave} loading={status === 'saving'} size="lg">
          Guardar y continuar →
        </Button>
      </div>
    </div>
  )
}
