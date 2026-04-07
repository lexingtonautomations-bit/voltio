'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import { updateUserData, getUserTarifas, updateUserTarifas } from '@/lib/firestore'
import { useAuth } from '@/contexts/AuthContext'
import type { Tarifas, Material, OficioType } from '@/lib/types'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Select from '@/components/ui/Select'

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

type Tab = 'datos' | 'tarifas' | 'pdf'

export default function PerfilPage() {
  const { user, userData, refreshUserData } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('datos')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)

  // Datos personales
  const [nombre, setNombre] = useState('')
  const [nombreEmpresa, setNombreEmpresa] = useState('')
  const [oficio, setOficio] = useState<OficioType>('Electricista')
  const [telefono, setTelefono] = useState('')
  const [nif, setNif] = useState('')
  const [direccionFiscal, setDireccionFiscal] = useState('')

  // Tarifas
  const [precioHora, setPrecioHora] = useState(35)
  const [precioDesplazamiento, setPrecioDesplazamiento] = useState(25)
  const [materiales, setMateriales] = useState<Material[]>([])

  // PDF config
  const [piePagina, setPiePagina] = useState('')
  const [condicionesPago, setCondicionesPago] = useState('')
  const [mostrarLogo, setMostrarLogo] = useState(true)
  const [mostrarNif, setMostrarNif] = useState(true)

  useEffect(() => {
    if (!userData) return
    setNombre(userData.nombre ?? '')
    setNombreEmpresa(userData.nombreEmpresa ?? '')
    setOficio(userData.oficio ?? 'Electricista')
    setTelefono(userData.telefono ?? '')
    setNif(userData.nif ?? '')
    setDireccionFiscal(userData.direccionFiscal ?? '')
    setPiePagina(userData.pdfConfig?.piePagina ?? '')
    setCondicionesPago(userData.pdfConfig?.condicionesPago ?? '')
    setMostrarLogo(userData.pdfConfig?.mostrarLogo ?? true)
    setMostrarNif(userData.pdfConfig?.mostrarNif ?? true)
  }, [userData])

  useEffect(() => {
    if (!user) return
    getUserTarifas(user.uid).then((data) => {
      if (data) {
        setPrecioHora(data.precioHora)
        setPrecioDesplazamiento(data.precioDesplazamiento)
        setMateriales(data.materiales ?? [])
      }
    })
  }, [user])

  async function handleSaveDatos() {
    if (!user) return
    setSaving(true)
    await updateUserData(user.uid, {
      nombre,
      nombreEmpresa: nombreEmpresa || undefined,
      oficio,
      telefono,
      nif,
      direccionFiscal,
    })
    await refreshUserData()
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleSaveTarifas() {
    if (!user) return
    setSaving(true)
    await updateUserTarifas(user.uid, { precioHora, precioDesplazamiento, materiales })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleSavePDF() {
    if (!user) return
    setSaving(true)
    await updateUserData(user.uid, {
      pdfConfig: { mostrarLogo, mostrarNif, piePagina, condicionesPago },
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploadingLogo(true)
    const storageRef = ref(storage, `logos/${user.uid}/${file.name}`)
    await uploadBytes(storageRef, file)
    const url = await getDownloadURL(storageRef)
    await updateUserData(user.uid, { logoUrl: url })
    await refreshUserData()
    setUploadingLogo(false)
  }

  function addMaterial() {
    setMateriales((prev) => [...prev, { descripcion: '', precioUnit: 0, unidad: 'ud' }])
  }

  function updateMaterial(i: number, field: keyof Material, value: string | number) {
    setMateriales((prev) =>
      prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m))
    )
  }

  function removeMaterial(i: number) {
    setMateriales((prev) => prev.filter((_, idx) => idx !== i))
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: 'datos', label: 'Datos personales' },
    { key: 'tarifas', label: 'Mis tarifas' },
    { key: 'pdf', label: 'Configuración PDF' },
  ]

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-syne font-bold text-2xl text-text-primary">Mi perfil</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-bg-secondary rounded-xl p-1 border border-[rgba(245,166,35,0.1)]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={[
              'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all',
              activeTab === t.key
                ? 'bg-amber text-bg-primary'
                : 'text-text-muted hover:text-text-primary',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Datos personales */}
      {activeTab === 'datos' && (
        <Card>
          <div className="space-y-4">
            {/* Logo */}
            <div className="flex items-center gap-4 pb-4 border-b border-[rgba(240,238,232,0.08)]">
              <div className="w-16 h-16 rounded-xl bg-bg-tertiary border border-[rgba(245,166,35,0.15)] flex items-center justify-center overflow-hidden">
                {userData?.logoUrl ? (
                  <Image src={userData.logoUrl} alt="Logo" width={64} height={64} className="object-contain" />
                ) : (
                  <span className="text-2xl font-syne font-bold text-amber">
                    {nombre?.charAt(0)?.toUpperCase() ?? 'V'}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary mb-1">Logo de empresa</p>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => logoInputRef.current?.click()}
                  loading={uploadingLogo}
                >
                  {uploadingLogo ? 'Subiendo...' : 'Cambiar logo'}
                </Button>
              </div>
            </div>

            <Input label="Nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            <Input label="Nombre de empresa (opcional)" value={nombreEmpresa} onChange={(e) => setNombreEmpresa(e.target.value)} />
            <Select
              label="Oficio"
              options={OFICIOS}
              value={oficio}
              onChange={(e) => setOficio(e.target.value as OficioType)}
            />
            <Input label="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            <Input label="NIF / CIF" value={nif} onChange={(e) => setNif(e.target.value)} />
            <Input label="Dirección fiscal" value={direccionFiscal} onChange={(e) => setDireccionFiscal(e.target.value)} />

            <div className="flex justify-end pt-2">
              <Button onClick={handleSaveDatos} loading={saving}>
                {saved ? '✓ Guardado' : 'Guardar cambios'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tarifas */}
      {activeTab === 'tarifas' && (
        <Card>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Precio por hora (€)"
                type="number"
                value={precioHora}
                onChange={(e) => setPrecioHora(Number(e.target.value))}
                hint="Precio de tu mano de obra por hora"
              />
              <Input
                label="Desplazamiento (€)"
                type="number"
                value={precioDesplazamiento}
                onChange={(e) => setPrecioDesplazamiento(Number(e.target.value))}
                hint="Precio fijo por desplazamiento"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-text-muted">Mis materiales habituales</label>
                <Button variant="ghost" size="sm" onClick={addMaterial}>+ Añadir</Button>
              </div>

              {materiales.length === 0 ? (
                <p className="text-xs text-text-muted text-center py-4">
                  Añade tus materiales habituales para que la IA los use en los presupuestos
                </p>
              ) : (
                <div className="space-y-3">
                  {materiales.map((m, i) => (
                    <div key={i} className="grid grid-cols-[1fr_100px_80px_auto] gap-2 items-end">
                      <Input
                        placeholder="Descripción"
                        value={m.descripcion}
                        onChange={(e) => updateMaterial(i, 'descripcion', e.target.value)}
                      />
                      <Input
                        placeholder="Precio €"
                        type="number"
                        value={m.precioUnit}
                        onChange={(e) => updateMaterial(i, 'precioUnit', Number(e.target.value))}
                      />
                      <Input
                        placeholder="Unidad"
                        value={m.unidad}
                        onChange={(e) => updateMaterial(i, 'unidad', e.target.value)}
                      />
                      <button
                        onClick={() => removeMaterial(i)}
                        className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button onClick={handleSaveTarifas} loading={saving}>
                {saved ? '✓ Guardado' : 'Guardar tarifas'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* PDF config */}
      {activeTab === 'pdf' && (
        <Card>
          <div className="space-y-6">
            <div className="flex flex-col gap-4">
              <label className="flex items-center justify-between">
                <span className="text-sm text-text-primary">Mostrar logo en PDF</span>
                <button
                  onClick={() => setMostrarLogo(!mostrarLogo)}
                  className={[
                    'w-10 h-6 rounded-full transition-colors relative',
                    mostrarLogo ? 'bg-amber' : 'bg-bg-tertiary border border-[rgba(245,166,35,0.15)]',
                  ].join(' ')}
                >
                  <span className={[
                    'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                    mostrarLogo ? 'translate-x-4' : 'translate-x-0.5',
                  ].join(' ')} />
                </button>
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-text-primary">Mostrar NIF en PDF</span>
                <button
                  onClick={() => setMostrarNif(!mostrarNif)}
                  className={[
                    'w-10 h-6 rounded-full transition-colors relative',
                    mostrarNif ? 'bg-amber' : 'bg-bg-tertiary border border-[rgba(245,166,35,0.15)]',
                  ].join(' ')}
                >
                  <span className={[
                    'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                    mostrarNif ? 'translate-x-4' : 'translate-x-0.5',
                  ].join(' ')} />
                </button>
              </label>
            </div>

            <Textarea
              label="Pie de página"
              rows={3}
              value={piePagina}
              onChange={(e) => setPiePagina(e.target.value)}
              placeholder="Texto que aparece al final del PDF"
            />
            <Textarea
              label="Condiciones de pago"
              rows={3}
              value={condicionesPago}
              onChange={(e) => setCondicionesPago(e.target.value)}
              placeholder="Pago a 30 días de la aceptación del presupuesto"
            />

            <div className="flex justify-end pt-2">
              <Button onClick={handleSavePDF} loading={saving}>
                {saved ? '✓ Guardado' : 'Guardar configuración'}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
