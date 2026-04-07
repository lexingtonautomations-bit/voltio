import { NextRequest, NextResponse } from 'next/server'
import { getAdminFirestore, getAdminAuth } from '@/lib/firebase-admin'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import PresupuestoPDF from '@/components/pdf/PresupuestoPDF'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Auth
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  let uid: string
  try {
    const decoded = await getAdminAuth().verifyIdToken(authHeader.slice(7))
    uid = decoded.uid
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const db = getAdminFirestore()

  // Fetch presupuesto
  const presSnap = await db.collection('presupuestos').doc(params.id).get()
  if (!presSnap.exists) {
    return NextResponse.json({ error: 'Presupuesto no encontrado' }, { status: 404 })
  }
  const presData = presSnap.data() as Record<string, unknown>

  // Verify ownership
  if (presData.uid !== uid) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  // Fetch user data
  const userSnap = await db.collection('users').doc(uid).get()
  const userData = (userSnap.data() ?? {}) as Record<string, unknown>

  // Build typed presupuesto for PDF
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const presupuesto = presData as any

  // Generate PDF
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const element = createElement(PresupuestoPDF, { presupuesto, userData: userData as any }) as any
  const pdfBuffer = await renderToBuffer(element)

  return new NextResponse(pdfBuffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="presupuesto-${(presData.numero as number) ?? params.id}.pdf"`,
    },
  })
}
