'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { getPresupuestoByToken } from '@/lib/firestore'
import type { Presupuesto, UserData } from '@/lib/types'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Logo from '@/components/ui/Logo'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(ts: { toDate: () => Date }) {
  return ts.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function PresupuestoPublicoPage() {
  const { token } = useParams<{ token: string }>()
  const [presupuesto, setPresupuesto] = useState<Presupuesto | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'notfound'>('loading')
  const [actionStatus, setActionStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const [motivoRechazo, setMotivoRechazo] = useState('')
  const [showRechazarForm, setShowRechazarForm] = useState(false)

  useEffect(() => {
    async function load() {
      const p = await getPresupuestoByToken(token)
      if (!p) {
        setStatus('notfound')
        return
      }
      setPresupuesto(p)

      // Load tech user data
      const { getUserData } = await import('@/lib/firestore')
      const u = await getUserData(p.uid)
      setUserData(u)
      setStatus('loaded')
    }
    load()
  }, [token])

  async function handleAceptar() {
    if (!presupuesto) return
    setActionStatus('loading')
    await fetch(`/api/presupuesto/${presupuesto.token}/aceptar`, { method: 'POST' })
    setPresupuesto((p) => p ? { ...p, estado: 'aceptado' } : p)
    setActionStatus('done')
  }

  async function handleRechazar() {
    if (!presupuesto) return
    setActionStatus('loading')
    await fetch(`/api/presupuesto/${presupuesto.token}/rechazar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ motivoRechazo }),
    })
    setPresupuesto((p) => p ? { ...p, estado: 'rechazado', motivoRechazo } : p)
    setActionStatus('done')
    setShowRechazarForm(false)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (status === 'notfound' || !presupuesto) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-text-muted mb-2">Presupuesto no encontrado</p>
          <p className="text-xs text-text-muted/60">El enlace puede haber expirado o ser incorrecto</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        {/* Tech header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            {userData?.logoUrl ? (
              <Image
                src={userData.logoUrl}
                alt="Logo"
                width={56}
                height={56}
                className="rounded-xl object-contain bg-bg-secondary"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-bg-secondary border border-[rgba(245,166,35,0.15)] flex items-center justify-center font-syne font-bold text-amber text-xl">
                {userData?.nombre?.charAt(0)?.toUpperCase() ?? 'V'}
              </div>
            )}
            <div>
              <p className="font-syne font-bold text-text-primary">
                {userData?.nombreEmpresa ?? userData?.nombre}
              </p>
              <p className="text-text-muted text-sm">{userData?.oficio}</p>
              {userData?.telefono && <p className="text-text-muted text-xs">{userData.telefono}</p>}
            </div>
          </div>
          <Logo size="sm" className="opacity-50" />
        </div>

        {/* Presupuesto header */}
        <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-syne font-bold text-xl text-text-primary mb-1">
                Presupuesto #{presupuesto.numero}
              </h1>
              <p className="text-text-muted text-sm">{formatDate(presupuesto.createdAt)}</p>
            </div>
            <div
              className={[
                'px-3 py-1.5 rounded-full text-xs font-semibold border',
                presupuesto.estado === 'aceptado'
                  ? 'bg-green-500/10 text-green-400 border-green-500/20'
                  : presupuesto.estado === 'rechazado'
                    ? 'bg-red-500/10 text-red-400 border-red-500/20'
                    : 'bg-amber-dim text-amber border-amber/20',
              ].join(' ')}
            >
              {presupuesto.estado === 'aceptado'
                ? '✓ Aceptado'
                : presupuesto.estado === 'rechazado'
                  ? '✗ Rechazado'
                  : 'Pendiente'}
            </div>
          </div>

          {/* Client */}
          <div className="border-t border-[rgba(240,238,232,0.06)] pt-4">
            <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Para</p>
            <p className="text-text-primary font-medium">{presupuesto.cliente.nombre}</p>
            {presupuesto.cliente.direccion && (
              <p className="text-text-muted text-sm">{presupuesto.cliente.direccion}</p>
            )}
          </div>

          <div className="border-t border-[rgba(240,238,232,0.06)] pt-4">
            <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Trabajo</p>
            <p className="text-text-primary text-sm">{presupuesto.tipoTrabajo}</p>
          </div>
        </div>

        {/* Partidas */}
        <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(240,238,232,0.06)]">
                <th className="px-4 py-3 text-left text-xs text-text-muted">Descripción</th>
                <th className="px-4 py-3 text-right text-xs text-text-muted">Uds.</th>
                <th className="px-4 py-3 text-right text-xs text-text-muted">P.U.</th>
                <th className="px-4 py-3 text-right text-xs text-text-muted">Total</th>
              </tr>
            </thead>
            <tbody>
              {presupuesto.partidas.map((p, i) => (
                <tr key={i} className="border-b border-[rgba(240,238,232,0.04)]">
                  <td className="px-4 py-3 text-sm text-text-primary">{p.descripcion}</td>
                  <td className="px-4 py-3 text-sm text-text-muted text-right">{p.unidades}</td>
                  <td className="px-4 py-3 text-sm text-text-muted text-right">{formatCurrency(p.precioUnit)}</td>
                  <td className="px-4 py-3 text-sm font-medium text-text-primary text-right">{formatCurrency(p.total)}</td>
                </tr>
              ))}
              <tr className="border-b border-[rgba(240,238,232,0.04)] bg-bg-tertiary/30">
                <td className="px-4 py-3 text-sm text-text-muted">Mano de obra</td>
                <td className="px-4 py-3 text-sm text-text-muted text-right">{presupuesto.horasManoObra}h</td>
                <td className="px-4 py-3 text-sm text-text-muted text-right">{formatCurrency(presupuesto.precioHora)}/h</td>
                <td className="px-4 py-3 text-sm font-medium text-text-primary text-right">{formatCurrency(presupuesto.totalManoObra)}</td>
              </tr>
            </tbody>
          </table>

          {/* Totals */}
          <div className="p-4 space-y-1.5 border-t border-[rgba(240,238,232,0.06)]">
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Subtotal</span>
              <span className="text-text-primary">{formatCurrency(presupuesto.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">IVA (21%)</span>
              <span className="text-text-primary">{formatCurrency(presupuesto.iva)}</span>
            </div>
            <div className="flex justify-between border-t border-[rgba(240,238,232,0.08)] pt-2 mt-2">
              <span className="font-syne font-bold text-text-primary">Total</span>
              <span className="font-syne font-bold text-2xl text-amber">{formatCurrency(presupuesto.total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {presupuesto.notas && (
          <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-5">
            <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Notas</p>
            <p className="text-sm text-text-muted leading-relaxed">{presupuesto.notas}</p>
          </div>
        )}

        {/* PDF config footer */}
        {userData?.pdfConfig?.condicionesPago && (
          <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-5">
            <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Condiciones de pago</p>
            <p className="text-sm text-text-muted leading-relaxed">{userData.pdfConfig.condicionesPago}</p>
          </div>
        )}

        {/* Accept / Reject */}
        {(presupuesto.estado === 'borrador' || presupuesto.estado === 'enviado') && (
          <div className="space-y-3">
            {!showRechazarForm ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAceptar}
                  disabled={actionStatus === 'loading'}
                  className="py-4 rounded-2xl bg-green-500 hover:bg-green-400 text-white font-semibold text-base transition-colors disabled:opacity-50 shadow-lg shadow-green-500/20"
                >
                  {actionStatus === 'loading' ? '...' : '✓ Aceptar presupuesto'}
                </button>
                <button
                  onClick={() => setShowRechazarForm(true)}
                  className="py-4 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold text-base transition-colors"
                >
                  ✗ Rechazar
                </button>
              </div>
            ) : (
              <div className="bg-bg-secondary rounded-2xl border border-red-500/20 p-5 space-y-4">
                <p className="text-sm text-text-primary font-medium">¿Por qué rechazas el presupuesto?</p>
                <textarea
                  value={motivoRechazo}
                  onChange={(e) => setMotivoRechazo(e.target.value)}
                  placeholder="Motivo (opcional)..."
                  rows={3}
                  className="w-full bg-bg-tertiary border border-[rgba(245,166,35,0.15)] rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:ring-1 focus:ring-amber/30 resize-none"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRechazarForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-bg-tertiary text-text-muted text-sm font-medium transition-colors hover:text-text-primary"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleRechazar}
                    disabled={actionStatus === 'loading'}
                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    Confirmar rechazo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Post-action states */}
        {presupuesto.estado === 'aceptado' && (
          <div className="text-center py-6 bg-green-500/10 rounded-2xl border border-green-500/20">
            <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-green-400">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="font-syne font-semibold text-green-400 text-lg">Presupuesto aceptado</p>
            <p className="text-text-muted text-sm mt-1">El técnico ha sido notificado. Gracias.</p>
          </div>
        )}

        {presupuesto.estado === 'rechazado' && (
          <div className="text-center py-6 bg-red-500/10 rounded-2xl border border-red-500/20">
            <p className="font-syne font-semibold text-red-400 text-lg">Presupuesto rechazado</p>
            {presupuesto.motivoRechazo && (
              <p className="text-text-muted text-sm mt-2">{presupuesto.motivoRechazo}</p>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-4">
          <p className="text-xs text-text-muted/50">
            Generado con <span className="text-amber/60">Voltio</span>
          </p>
        </div>
      </div>
    </div>
  )
}
