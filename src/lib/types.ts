import { Timestamp } from 'firebase/firestore'

export type OficioType =
  | 'Electricista'
  | 'Fontanero'
  | 'Aparejador'
  | 'Técnico de climatización'
  | 'Técnico de mantenimiento'
  | 'Carpintero'
  | 'Pintor'
  | 'Otro'

export type PlanType = 'trial' | 'basico' | 'pro' | 'empresa'

export type EstadoPresupuesto = 'borrador' | 'enviado' | 'aceptado' | 'rechazado'

export type TipoTrabajo =
  | 'Instalación nueva'
  | 'Reforma'
  | 'Reparación'
  | 'Mantenimiento'
  | 'Inspección'
  | 'Otro'

export interface PdfConfig {
  mostrarLogo: boolean
  mostrarNif: boolean
  piePagina: string
  condicionesPago: string
}

export interface UserData {
  uid: string
  nombre: string
  nombreEmpresa?: string
  oficio: OficioType
  email: string
  telefono: string
  nif: string
  direccionFiscal: string
  logoUrl?: string
  plan: PlanType
  trialEnd: Timestamp
  stripeCustomerId?: string
  createdAt: Timestamp
  pdfConfig: PdfConfig
}

export interface Material {
  descripcion: string
  precioUnit: number
  unidad: string
}

export interface Tarifas {
  precioHora: number
  precioDesplazamiento: number
  materiales: Material[]
  updatedAt: Timestamp
}

export interface Partida {
  descripcion: string
  unidades: number
  precioUnit: number
  total: number
}

export interface ClienteData {
  nombre: string
  telefono: string
  email: string
  direccion: string
}

export interface Presupuesto {
  id: string
  uid: string
  numero: number
  token: string
  estado: EstadoPresupuesto
  cliente: ClienteData
  tipoTrabajo: TipoTrabajo | string
  descripcionVoz?: string
  fotosUrls: string[]
  partidas: Partida[]
  horasManoObra: number
  precioHora: number
  totalManoObra: number
  subtotal: number
  iva: number
  total: number
  notas: string
  motivoRechazo?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface Cliente {
  nombre: string
  telefono: string
  email: string
  direccion: string
  totalPresupuestos: number
  totalAceptados: number
  importeTotal: number
  ultimoPresupuesto: Timestamp
  presupuestos: Presupuesto[]
}

export interface PresupuestoGenerado {
  partidas: Partida[]
  horasManoObra: number
  precioHora: number
  totalManoObra: number
  subtotal: number
  iva: number
  total: number
  notas: string
}
