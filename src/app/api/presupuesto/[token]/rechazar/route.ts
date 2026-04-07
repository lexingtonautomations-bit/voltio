import { NextRequest, NextResponse } from 'next/server'
import { getAdminFirestore } from '@/lib/firebase-admin'
import { FieldValue } from 'firebase-admin/firestore'

export async function POST(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  const db = getAdminFirestore()

  const snapshot = await db
    .collection('presupuestos')
    .where('token', '==', params.token)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return NextResponse.json({ error: 'Presupuesto no encontrado' }, { status: 404 })
  }

  let motivoRechazo = ''
  try {
    const body = await req.json()
    motivoRechazo = body.motivoRechazo ?? ''
  } catch {
    // body is optional
  }

  const docRef = snapshot.docs[0].ref
  await docRef.update({
    estado: 'rechazado',
    motivoRechazo,
    updatedAt: FieldValue.serverTimestamp(),
  })

  return NextResponse.json({ ok: true })
}
