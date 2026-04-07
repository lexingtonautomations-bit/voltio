import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  Timestamp,
  runTransaction,
} from 'firebase/firestore'
import { db } from './firebase'
import type { UserData, Tarifas, Presupuesto, EstadoPresupuesto } from './types'
import { v4 as uuidv4 } from 'uuid'

// ── Users ─────────────────────────────────────────────────────────────────────

export async function getUserData(uid: string): Promise<UserData | null> {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return snap.data() as UserData
}

export async function createUserData(uid: string, data: Omit<UserData, 'uid' | 'createdAt' | 'trialEnd' | 'plan'>): Promise<void> {
  const trialEnd = Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
  await setDoc(doc(db, 'users', uid), {
    ...data,
    uid,
    plan: 'trial',
    trialEnd,
    createdAt: Timestamp.now(),
  })
}

export async function updateUserData(uid: string, data: Partial<UserData>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), data as Record<string, unknown>)
}

// ── Tarifas ───────────────────────────────────────────────────────────────────

export async function getUserTarifas(uid: string): Promise<Tarifas | null> {
  const ref = doc(db, 'users', uid, 'tarifas', 'default')
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return snap.data() as Tarifas
}

export async function createDefaultTarifas(uid: string): Promise<void> {
  await setDoc(doc(db, 'users', uid, 'tarifas', 'default'), {
    precioHora: 35,
    precioDesplazamiento: 25,
    materiales: [],
    updatedAt: Timestamp.now(),
  })
}

export async function updateUserTarifas(uid: string, data: Partial<Tarifas>): Promise<void> {
  await setDoc(
    doc(db, 'users', uid, 'tarifas', 'default'),
    { ...data, updatedAt: Timestamp.now() },
    { merge: true }
  )
}

// ── Presupuestos ──────────────────────────────────────────────────────────────

export async function getNextPresupuestoNumero(uid: string): Promise<number> {
  const userRef = doc(db, 'users', uid)
  let numero = 1
  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef)
    const data = userSnap.data() as Record<string, unknown> | undefined
    const current = (data?.ultimoNumeroPresupuesto as number | undefined) ?? 0
    numero = current + 1
    transaction.update(userRef, { ultimoNumeroPresupuesto: numero })
  })
  return numero
}

export async function createPresupuesto(
  uid: string,
  data: Omit<Presupuesto, 'id' | 'uid' | 'numero' | 'token' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const numero = await getNextPresupuestoNumero(uid)
  const token = uuidv4()
  const now = Timestamp.now()
  const ref = await addDoc(collection(db, 'presupuestos'), {
    ...data,
    uid,
    numero,
    token,
    createdAt: now,
    updatedAt: now,
  })
  return ref.id
}

export async function getPresupuesto(id: string): Promise<Presupuesto | null> {
  const ref = doc(db, 'presupuestos', id)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Presupuesto
}

export async function getPresupuestoByToken(token: string): Promise<Presupuesto | null> {
  const q = query(collection(db, 'presupuestos'), where('token', '==', token))
  const snap = await getDocs(q)
  if (snap.empty) return null
  const first = snap.docs[0]
  return { id: first.id, ...first.data() } as Presupuesto
}

export async function getUserPresupuestos(
  uid: string,
  estado?: EstadoPresupuesto
): Promise<Presupuesto[]> {
  const constraints = [where('uid', '==', uid), orderBy('createdAt', 'desc')]
  if (estado) {
    constraints.splice(1, 0, where('estado', '==', estado))
  }
  const q = query(collection(db, 'presupuestos'), ...constraints)
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Presupuesto))
}

export async function updatePresupuesto(id: string, data: Partial<Presupuesto>): Promise<void> {
  await updateDoc(doc(db, 'presupuestos', id), {
    ...(data as Record<string, unknown>),
    updatedAt: Timestamp.now(),
  })
}

export async function deletePresupuesto(id: string): Promise<void> {
  const { deleteDoc } = await import('firebase/firestore')
  await deleteDoc(doc(db, 'presupuestos', id))
}

// ── Clientes (derived) ────────────────────────────────────────────────────────

export async function getClientes(uid: string) {
  const presupuestos = await getUserPresupuestos(uid)
  const map = new Map<string, {
    nombre: string
    telefono: string
    email: string
    direccion: string
    presupuestos: Presupuesto[]
  }>()

  for (const p of presupuestos) {
    const key = p.cliente.telefono || p.cliente.email
    if (!key) continue
    if (!map.has(key)) {
      map.set(key, {
        nombre: p.cliente.nombre,
        telefono: p.cliente.telefono,
        email: p.cliente.email,
        direccion: p.cliente.direccion,
        presupuestos: [],
      })
    }
    map.get(key)!.presupuestos.push(p)
  }

  return Array.from(map.entries()).map(([, c]) => ({
    ...c,
    totalPresupuestos: c.presupuestos.length,
    totalAceptados: c.presupuestos.filter((p) => p.estado === 'aceptado').length,
    importeTotal: c.presupuestos
      .filter((p) => p.estado === 'aceptado')
      .reduce((sum, p) => sum + p.total, 0),
    ultimoPresupuesto: c.presupuestos[0]?.createdAt,
  }))
}
