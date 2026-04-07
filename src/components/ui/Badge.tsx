import type { EstadoPresupuesto } from '@/lib/types'

interface BadgeProps {
  estado: EstadoPresupuesto
  className?: string
}

const estadoConfig: Record<EstadoPresupuesto, { label: string; classes: string }> = {
  borrador: {
    label: 'Borrador',
    classes: 'bg-[rgba(122,122,138,0.15)] text-text-muted border border-[rgba(122,122,138,0.2)]',
  },
  enviado: {
    label: 'Enviado',
    classes: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  },
  aceptado: {
    label: 'Aceptado',
    classes: 'bg-green-500/10 text-green-400 border border-green-500/20',
  },
  rechazado: {
    label: 'Rechazado',
    classes: 'bg-red-500/10 text-red-400 border border-red-500/20',
  },
}

export default function Badge({ estado, className = '' }: BadgeProps) {
  const config = estadoConfig[estado]
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
        config.classes,
        className,
      ].join(' ')}
    >
      {config.label}
    </span>
  )
}
