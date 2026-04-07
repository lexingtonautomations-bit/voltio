import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getAdminFirestore, getAdminAuth } from '@/lib/firebase-admin'

export async function POST(req: NextRequest) {
  // Auth
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const token = authHeader.slice(7)

  let uid: string
  try {
    const adminAuth = getAdminAuth()
    const decoded = await adminAuth.verifyIdToken(token)
    uid = decoded.uid
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const body = await req.json()
  const { clienteData, tipoTrabajo, transcripcion, fotosUrls, notas } = body

  // Fetch user data + tarifas
  const db = getAdminFirestore()
  const userSnap = await db.collection('users').doc(uid).get()
  const userData = userSnap.data()

  const tarifasSnap = await db.collection('users').doc(uid).collection('tarifas').doc('default').get()
  const tarifas = tarifasSnap.exists ? tarifasSnap.data() : { precioHora: 35, precioDesplazamiento: 25, materiales: [] }

  const oficio = userData?.oficio ?? 'Técnico'
  const tarifasStr = JSON.stringify(tarifas, null, 2)

  // Build Gemini prompt
  const systemPrompt = `Eres un asistente experto en presupuestos para autónomos de oficios técnicos en España. El técnico es ${oficio}. Sus tarifas propias son: ${tarifasStr}. Usa estas tarifas como base y solo usa precios de mercado para lo que no esté en sus tarifas. Basándote en la descripción del trabajo, genera un presupuesto profesional desglosado. Devuelve ÚNICAMENTE JSON válido con esta estructura exacta:
{
  "partidas": [{"descripcion": "string", "unidades": number, "precioUnit": number, "total": number}],
  "horasManoObra": number,
  "precioHora": number,
  "totalManoObra": number,
  "subtotal": number,
  "iva": number,
  "total": number,
  "notas": "string"
}
Los campos "iva" debe ser siempre el 21% del subtotal. El "total" debe ser subtotal + iva. Devuelve solo el JSON, sin markdown, sin explicaciones.`

  const userContent = [
    `Tipo de trabajo: ${tipoTrabajo}`,
    transcripcion ? `Descripción del técnico: ${transcripcion}` : '',
    notas ? `Notas adicionales: ${notas}` : '',
    `Cliente: ${clienteData?.nombre ?? ''}, Dirección: ${clienteData?.direccion ?? ''}`,
  ]
    .filter(Boolean)
    .join('\n')

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '')
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })

  const parts: { text?: string; inlineData?: { data: string; mimeType: string } }[] = [
    { text: systemPrompt + '\n\n' + userContent },
  ]

  // Attach photos if any
  if (fotosUrls && fotosUrls.length > 0) {
    for (const url of fotosUrls.slice(0, 5)) {
      try {
        const imgRes = await fetch(url)
        const buffer = await imgRes.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        const mimeType = imgRes.headers.get('content-type') ?? 'image/jpeg'
        parts.push({ inlineData: { data: base64, mimeType } })
      } catch {
        // skip failed image
      }
    }
  }

  try {
    const result = await model.generateContent(parts as Parameters<typeof model.generateContent>[0])
    const text = result.response.text().trim()

    // Extract JSON (in case model wraps in ```json ... ```)
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')
    const parsed = JSON.parse(jsonMatch[0])

    return NextResponse.json(parsed)
  } catch (e) {
    console.error('Gemini error:', e)
    return NextResponse.json({ error: 'Error al generar el presupuesto con IA' }, { status: 500 })
  }
}
