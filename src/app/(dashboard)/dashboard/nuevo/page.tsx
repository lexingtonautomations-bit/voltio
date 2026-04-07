'use client'

import { useState } from 'react'
import type { ClienteData } from '@/lib/types'
import Step1Cliente from '@/components/nuevo/Step1Cliente'
import Step2Trabajo from '@/components/nuevo/Step2Trabajo'
import Step3IA from '@/components/nuevo/Step3IA'
import Step4Envio from '@/components/nuevo/Step4Envio'

type Step = 1 | 2 | 3 | 4

interface StepData {
  cliente?: ClienteData
  tipoTrabajo?: string
  transcripcion?: string
  fotosUrls?: string[]
  notas?: string
  presupuestoId?: string
}

const STEPS = [
  { number: 1, label: 'Cliente' },
  { number: 2, label: 'Trabajo' },
  { number: 3, label: 'IA genera' },
  { number: 4, label: 'Envío' },
]

export default function NuevoPresupuestoPage() {
  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [data, setData] = useState<StepData>({})

  function handleStep1(stepData: { cliente: ClienteData; tipoTrabajo: string }) {
    setData((prev) => ({ ...prev, ...stepData }))
    setCurrentStep(2)
  }

  function handleStep2(stepData: { transcripcion: string; fotosUrls: string[]; notas: string }) {
    setData((prev) => ({ ...prev, ...stepData }))
    setCurrentStep(3)
  }

  function handleStep3(presupuestoId: string) {
    setData((prev) => ({ ...prev, presupuestoId }))
    setCurrentStep(4)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-syne font-bold text-2xl text-text-primary">Nuevo presupuesto</h1>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-0">
        {STEPS.map((step, i) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={[
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-syne transition-all',
                  currentStep === step.number
                    ? 'bg-amber text-bg-primary'
                    : currentStep > step.number
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-bg-tertiary text-text-muted border border-[rgba(245,166,35,0.15)]',
                ].join(' ')}
              >
                {currentStep > step.number ? '✓' : step.number}
              </div>
              <span
                className={[
                  'text-xs mt-1.5 hidden sm:block',
                  currentStep === step.number ? 'text-amber' : 'text-text-muted',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={[
                  'flex-1 h-px mx-2 mb-4',
                  currentStep > step.number
                    ? 'bg-green-500/30'
                    : 'bg-[rgba(240,238,232,0.08)]',
                ].join(' ')}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-6 md:p-8">
        {currentStep === 1 && (
          <Step1Cliente
            initialData={
              data.cliente ? { cliente: data.cliente, tipoTrabajo: data.tipoTrabajo ?? '' } : undefined
            }
            onNext={handleStep1}
          />
        )}
        {currentStep === 2 && (
          <Step2Trabajo
            onNext={handleStep2}
            onBack={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 3 && data.cliente && (
          <Step3IA
            clienteData={data.cliente}
            tipoTrabajo={data.tipoTrabajo ?? ''}
            transcripcion={data.transcripcion ?? ''}
            fotosUrls={data.fotosUrls ?? []}
            notas={data.notas ?? ''}
            onNext={handleStep3}
            onBack={() => setCurrentStep(2)}
          />
        )}
        {currentStep === 4 && data.presupuestoId && (
          <Step4Envio presupuestoId={data.presupuestoId} />
        )}
      </div>
    </div>
  )
}
