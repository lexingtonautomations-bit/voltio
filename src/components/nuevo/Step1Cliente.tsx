'use client'

import { useState } from 'react'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import type { ClienteData, TipoTrabajo } from '@/lib/types'

const TIPOS_TRABAJO: { value: TipoTrabajo; label: string }[] = [
  { value: 'Instalación nueva', label: 'Instalación nueva' },
  { value: 'Reforma', label: 'Reforma' },
  { value: 'Reparación', label: 'Reparación' },
  { value: 'Mantenimiento', label: 'Mantenimiento' },
  { value: 'Inspección', label: 'Inspección' },
  { value: 'Otro', label: 'Otro' },
]

interface Props {
  initialData?: { cliente: ClienteData; tipoTrabajo: string }
  onNext: (data: { cliente: ClienteData; tipoTrabajo: string }) => void
}

export default function Step1Cliente({ initialData, onNext }: Props) {
  const [form, setForm] = useState<ClienteData>({
    nombre: initialData?.cliente?.nombre ?? '',
    telefono: initialData?.cliente?.telefono ?? '',
    email: initialData?.cliente?.email ?? '',
    direccion: initialData?.cliente?.direccion ?? '',
  })
  const [tipoTrabajo, setTipoTrabajo] = useState(initialData?.tipoTrabajo ?? 'Reparación')
  const [errors, setErrors] = useState<Partial<ClienteData>>({})

  function validate() {
    const errs: Partial<ClienteData> = {}
    if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!form.telefono.trim() && !form.email.trim()) {
      errs.telefono = 'Introduce al menos teléfono o email'
    }
    return errs
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onNext({ cliente: form, tipoTrabajo })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Nombre del cliente *"
        placeholder="María García"
        value={form.nombre}
        onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
        error={errors.nombre}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Teléfono"
          type="tel"
          placeholder="600 000 000"
          value={form.telefono}
          onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))}
          error={errors.telefono}
        />
        <Input
          label="Email"
          type="email"
          placeholder="cliente@email.com"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        />
      </div>
      <Input
        label="Dirección del trabajo"
        placeholder="Calle Mayor 1, 3º A, Madrid"
        value={form.direccion}
        onChange={(e) => setForm((p) => ({ ...p, direccion: e.target.value }))}
      />
      <Select
        label="Tipo de trabajo"
        options={TIPOS_TRABAJO}
        value={tipoTrabajo}
        onChange={(e) => setTipoTrabajo(e.target.value)}
      />

      <div className="flex justify-end pt-2">
        <Button type="submit" size="lg">
          Continuar →
        </Button>
      </div>
    </form>
  )
}
