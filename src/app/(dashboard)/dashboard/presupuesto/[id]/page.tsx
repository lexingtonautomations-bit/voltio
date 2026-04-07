'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { getPresupuesto, updatePresupuesto, deletePresupuesto } from '@/lib/firestore'
import type { Presupuesto } from '@/lib/types'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(ts: { toDate: () => Date }) {
  return ts.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function PresupuestoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user, userData } = useAuth()
  const [presupuesto, setPresupuesto] = useState<Presupuesto | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [markSentLoading, setMarkSentLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    getPresupuesto(id).then((data) => {
      setPresupuesto(data)
      setLoading(false)
    })
  }, [id])

  async function handleMarkSent() {
    if (!presupuesto) return
    setMarkSentLoading(true)
    await updatePresupuesto(presupuesto.id, { estado: 'enviado' })
    setPresupuesto((p) => p ? { ...p, estado: 'enviado' } : p)
    setMarkSentLoading(false)
  }

  async function handleDelete() {
    if (!presupuesto) return
    setDeleting(true)
    await deletePresupuesto(presupuesto.id)
    router.push('/dashboard/presupuestos')
  }

  async function handleDownloadPDF() {
    if (!presupuesto || !user) return
    setPdfLoading(true)
    try {
      const token = await user.getIdToken()
      const res = await fetch(`/api/pdf/${presupuesto.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Error generando PDF')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `presupuesto-${presupuesto.numero}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setPdfLoading(false)
    }
  }

  function handleWhatsApp() {
    if (!presupuesto) return
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
    const link = `${appUrl}/presupuesto/${presupuesto.token}`
    const text = encodeURIComponent(
      `Hola ${presupuesto.cliente.nombre}, te adjunto el presupuesto para el trabajo de ${presupuesto.tipoTrabajo}.\n\nPuedes verlo y aceptarlo aquí: ${link}\n\nTotal: ${formatCurrency(presupuesto.total)}`
    )
    window.open(`https://wa.me/${presupuesto.cliente.telefono.replace(/\D/g, '')}?text=${text}`, '_blank')
  }

  function handleEmail() {
    if (!presupuesto) return
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
    const link = `${appUrl}/presupuesto/${presupuesto.token}`
    const subject = encodeURIComponent(`Presupuesto #${presupuesto.numero} - ${presupuesto.tipoTrabajo}`)
    const body = encodeURIComponent(
      `Hola ${presupuesto.cliente.nombre},\n\nTe envío el presupuesto para el trabajo de ${presupuesto.tipoTrabajo}.\n\nPuedes verlo y aceptarlo aquí:\n${link}\n\nTotal: ${formatCurrency(presupuesto.total)}\n\nGracias,\n${userData?.nombre}`
    )
    window.location.href = `mailto:${presupuesto.cliente.email}?subject=${subject}&body=${body}`
    handleMarkSent()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!presupuesto) {
    return (
      <div className="text-center py-16">
        <p className="text-text-muted mb-4">Presupuesto no encontrado</p>
        <Link href="/dashboard/presupuestos" className="text-amber hover:text-amber-light">
          ← Volver
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href="/dashboard/presupuestos" className="text-text-muted hover:text-amber transition-colors text-sm">
              ← Presupuestos
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="font-syne font-bold text-2xl text-text-primary">
              Presupuesto #{presupuesto.numero}
            </h1>
            <Badge estado={presupuesto.estado} />
          </div>
          <p className="text-text-muted text-sm mt-1">{formatDate(presupuesto.createdAt)}</p>
        </div>

        <div className="flex gap-2 flex-wrap justify-end">
          {(presupuesto.estado === 'borrador') && (
            <Button variant="secondary" size="sm" onClick={handleMarkSent} loading={markSentLoading}>
              Marcar como enviado
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleDownloadPDF} loading={pdfLoading}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={handleWhatsApp}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp
          </Button>
          <Button variant="secondary" size="sm" onClick={handleEmail}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Email
          </Button>
          <Button variant="danger" size="sm" onClick={() => setShowDeleteModal(true)}>
            Eliminar
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Client info */}
        <Card>
          <h3 className="font-syne font-semibold text-sm text-text-muted uppercase tracking-wide mb-4">Cliente</h3>
          <div className="space-y-2 text-sm">
            <p className="text-text-primary font-medium">{presupuesto.cliente.nombre}</p>
            {presupuesto.cliente.telefono && <p className="text-text-muted">{presupuesto.cliente.telefono}</p>}
            {presupuesto.cliente.email && <p className="text-text-muted">{presupuesto.cliente.email}</p>}
            {presupuesto.cliente.direccion && <p className="text-text-muted">{presupuesto.cliente.direccion}</p>}
          </div>
        </Card>

        {/* Work info */}
        <Card>
          <h3 className="font-syne font-semibold text-sm text-text-muted uppercase tracking-wide mb-4">Trabajo</h3>
          <div className="space-y-2 text-sm">
            <p className="text-text-primary font-medium">{presupuesto.tipoTrabajo}</p>
            {presupuesto.descripcionVoz && (
              <p className="text-text-muted text-xs leading-relaxed">{presupuesto.descripcionVoz}</p>
            )}
          </div>
        </Card>
      </div>

      {/* Partidas */}
      <Card padding="none">
        <div className="p-6 border-b border-[rgba(240,238,232,0.06)]">
          <h3 className="font-syne font-semibold text-text-primary">Desglose del presupuesto</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(240,238,232,0.06)]">
                {['Descripción', 'Uds.', 'Precio unit.', 'Total'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {presupuesto.partidas.map((partida, i) => (
                <tr key={i} className="border-b border-[rgba(240,238,232,0.04)]">
                  <td className="px-6 py-3 text-sm text-text-primary">{partida.descripcion}</td>
                  <td className="px-6 py-3 text-sm text-text-muted">{partida.unidades}</td>
                  <td className="px-6 py-3 text-sm text-text-muted">{formatCurrency(partida.precioUnit)}</td>
                  <td className="px-6 py-3 text-sm font-medium text-text-primary">{formatCurrency(partida.total)}</td>
                </tr>
              ))}
              <tr className="border-b border-[rgba(240,238,232,0.04)] bg-bg-tertiary/30">
                <td className="px-6 py-3 text-sm text-text-muted">Mano de obra</td>
                <td className="px-6 py-3 text-sm text-text-muted">{presupuesto.horasManoObra}h</td>
                <td className="px-6 py-3 text-sm text-text-muted">{formatCurrency(presupuesto.precioHora)}/h</td>
                <td className="px-6 py-3 text-sm font-medium text-text-primary">{formatCurrency(presupuesto.totalManoObra)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="p-6 border-t border-[rgba(240,238,232,0.06)]">
          <div className="flex justify-end">
            <div className="space-y-2 w-64">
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
                <span className="font-syne font-bold text-xl text-amber">{formatCurrency(presupuesto.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {presupuesto.notas && (
        <Card>
          <h3 className="font-syne font-semibold text-sm text-text-muted uppercase tracking-wide mb-3">Notas</h3>
          <p className="text-sm text-text-muted leading-relaxed">{presupuesto.notas}</p>
        </Card>
      )}

      {presupuesto.motivoRechazo && (
        <Card>
          <h3 className="font-syne font-semibold text-sm text-red-400 uppercase tracking-wide mb-3">Motivo de rechazo</h3>
          <p className="text-sm text-text-muted leading-relaxed">{presupuesto.motivoRechazo}</p>
        </Card>
      )}

      {/* Link público */}
      <Card>
        <h3 className="font-syne font-semibold text-sm text-text-muted uppercase tracking-wide mb-3">Enlace del cliente</h3>
        <div className="flex items-center gap-3">
          <code className="flex-1 text-xs text-text-muted bg-bg-tertiary rounded-lg px-3 py-2 truncate">
            {process.env.NEXT_PUBLIC_APP_URL}/presupuesto/{presupuesto.token}
          </code>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_APP_URL}/presupuesto/${presupuesto.token}`)}
          >
            Copiar
          </Button>
        </div>
      </Card>

      {/* Delete modal */}
      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Eliminar presupuesto">
        <p className="text-text-muted text-sm mb-6">
          ¿Estás seguro de que quieres eliminar el presupuesto #{presupuesto.numero}?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>Cancelar</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>Eliminar</Button>
        </div>
      </Modal>
    </div>
  )
}
