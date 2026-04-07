'use client'

import { useAuth } from '@/contexts/AuthContext'
import Card from '@/components/ui/Card'

const PLANES = [
  {
    nombre: 'Básico',
    precio: '29',
    features: ['30 presupuestos/mes', '1 usuario', 'PDF con marca propia', 'Soporte email'],
    stripeId: '#stripe-basico',
  },
  {
    nombre: 'Pro',
    precio: '69',
    destacado: true,
    features: [
      'Presupuestos ilimitados',
      '1 usuario',
      'Entrada por voz y foto',
      'Memoria de precios propia',
      'Envío directo WhatsApp',
      'Soporte prioritario',
    ],
    stripeId: '#stripe-pro',
  },
  {
    nombre: 'Empresa',
    precio: '149',
    features: [
      'Presupuestos ilimitados',
      'Hasta 5 usuarios',
      'Todo lo del Pro',
      'Panel de gestión del equipo',
      'Soporte dedicado',
    ],
    stripeId: '#stripe-empresa',
  },
]

const PLAN_LABELS: Record<string, string> = {
  trial: 'Prueba gratuita',
  basico: 'Básico',
  pro: 'Pro',
  empresa: 'Empresa',
}

export default function PlanPage() {
  const { userData } = useAuth()

  const planActual = userData?.plan ?? 'trial'
  const trialEnd = userData?.trialEnd?.toDate()

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="font-syne font-bold text-2xl text-text-primary">Mi plan</h1>

      {/* Current plan */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-muted text-sm mb-1">Plan actual</p>
            <div className="flex items-center gap-3">
              <span className="font-syne font-bold text-xl text-text-primary">
                {PLAN_LABELS[planActual]}
              </span>
              {planActual === 'trial' && (
                <span className="px-2.5 py-1 bg-amber-dim border border-amber/20 text-amber text-xs rounded-full font-medium">
                  Prueba gratuita
                </span>
              )}
            </div>
            {planActual === 'trial' && trialEnd && (
              <p className="text-text-muted text-sm mt-1">
                Expira el {trialEnd.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            )}
          </div>
          {planActual !== 'trial' && (
            <a
              href="#stripe-portal"
              className="px-4 py-2 bg-bg-tertiary text-text-muted border border-[rgba(245,166,35,0.15)] rounded-xl text-sm hover:border-amber/30 transition-colors"
            >
              Gestionar suscripción
            </a>
          )}
        </div>
      </Card>

      {/* Plans comparison */}
      <div>
        <h2 className="font-syne font-semibold text-lg text-text-primary mb-4">Actualizar plan</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {PLANES.map((plan) => {
            const isCurrent = plan.nombre.toLowerCase() === planActual
            return (
              <div
                key={plan.nombre}
                className={[
                  'rounded-2xl border p-6 flex flex-col',
                  plan.destacado
                    ? 'bg-amber-dim border-amber/30 relative'
                    : 'bg-bg-secondary border-[rgba(245,166,35,0.1)]',
                  isCurrent ? 'ring-2 ring-amber/40' : '',
                ].join(' ')}
              >
                {plan.destacado && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-amber text-bg-primary text-xs font-semibold px-3 py-1 rounded-full">
                      Más popular
                    </span>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3 right-4">
                    <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Actual
                    </span>
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="font-syne font-bold text-lg mb-1">{plan.nombre}</h3>
                  <div>
                    <span className="font-syne font-bold text-3xl text-text-primary">{plan.precio}€</span>
                    <span className="text-text-muted text-sm">/mes</span>
                  </div>
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-text-muted">
                      <span className="text-green-400 shrink-0 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={plan.stripeId}
                  className={[
                    'w-full text-center py-2.5 rounded-xl text-sm font-semibold transition-colors',
                    isCurrent
                      ? 'bg-bg-tertiary text-text-muted cursor-default border border-[rgba(245,166,35,0.1)]'
                      : plan.destacado
                        ? 'bg-amber text-bg-primary hover:bg-amber-light'
                        : 'bg-bg-primary border border-[rgba(245,166,35,0.2)] text-text-primary hover:border-amber/40',
                  ].join(' ')}
                  onClick={(e) => { if (isCurrent) e.preventDefault() }}
                >
                  {isCurrent ? 'Plan actual' : 'Seleccionar'}
                </a>
              </div>
            )
          })}
        </div>
      </div>

      <Card>
        <p className="text-sm text-text-muted text-center">
          Los pagos se procesan de forma segura con Stripe.
          Cancela en cualquier momento desde el portal de cliente.
        </p>
      </Card>
    </div>
  )
}
