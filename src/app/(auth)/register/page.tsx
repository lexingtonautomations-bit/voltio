'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { createUserData, createDefaultTarifas } from '@/lib/firestore'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Logo from '@/components/ui/Logo'
import type { OficioType } from '@/lib/types'

const OFICIOS: { value: OficioType; label: string }[] = [
  { value: 'Electricista', label: 'Electricista' },
  { value: 'Fontanero', label: 'Fontanero' },
  { value: 'Aparejador', label: 'Aparejador' },
  { value: 'Técnico de climatización', label: 'Técnico de climatización' },
  { value: 'Técnico de mantenimiento', label: 'Técnico de mantenimiento' },
  { value: 'Carpintero', label: 'Carpintero' },
  { value: 'Pintor', label: 'Pintor' },
  { value: 'Otro', label: 'Otro' },
]

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    oficio: 'Electricista' as OficioType,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    setLoading(true)
    try {
      const credential = await createUserWithEmailAndPassword(auth, form.email, form.password)
      const uid = credential.user.uid

      await createUserData(uid, {
        nombre: form.nombre,
        oficio: form.oficio,
        email: form.email,
        telefono: form.telefono,
        nif: '',
        direccionFiscal: '',
        pdfConfig: {
          mostrarLogo: true,
          mostrarNif: true,
          piePagina: 'Gracias por confiar en nosotros',
          condicionesPago: 'Pago a 30 días de la aceptación del presupuesto',
        },
      })

      await createDefaultTarifas(uid)

      router.push('/dashboard')
    } catch (err: unknown) {
      const firebaseError = err as { code?: string }
      if (firebaseError.code === 'auth/email-already-in-use') {
        setError('Este email ya está registrado')
      } else {
        setError('Error al crear la cuenta. Inténtalo de nuevo.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <Logo size="lg" />
          </Link>
          <p className="text-text-muted mt-3 text-sm">
            Prueba gratis 7 días • Sin tarjeta de crédito
          </p>
        </div>

        <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nombre completo"
              type="text"
              placeholder="Juan García"
              value={form.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              required
            />
            <Select
              label="Oficio"
              options={OFICIOS}
              value={form.oficio}
              onChange={(e) => handleChange('oficio', e.target.value)}
            />
            <Input
              label="Teléfono"
              type="tel"
              placeholder="600 000 000"
              value={form.telefono}
              onChange={(e) => handleChange('telefono', e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              required
              autoComplete="new-password"
            />

            {error && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Crear cuenta gratis
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-text-muted">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="text-amber hover:text-amber-light transition-colors">
              Inicia sesión
            </Link>
          </p>

          <p className="mt-4 text-center text-xs text-text-muted/60">
            Al registrarte aceptas nuestros{' '}
            <Link href="/aviso-legal" className="underline hover:text-text-muted">
              Términos de servicio
            </Link>{' '}
            y{' '}
            <Link href="/privacidad" className="underline hover:text-text-muted">
              Política de privacidad
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
