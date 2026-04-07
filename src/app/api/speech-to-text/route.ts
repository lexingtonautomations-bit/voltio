import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const audioFile = formData.get('audio') as Blob | null

  if (!audioFile) {
    return NextResponse.json({ error: 'No se recibió audio' }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_SPEECH_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'API key no configurada' }, { status: 500 })
  }

  try {
    const buffer = await audioFile.arrayBuffer()
    const base64Audio = Buffer.from(buffer).toString('base64')

    // Detect encoding based on mime type
    const mimeType = (audioFile as File).type ?? 'audio/webm'
    let encoding = 'WEBM_OPUS'
    if (mimeType.includes('ogg')) encoding = 'OGG_OPUS'
    else if (mimeType.includes('mp4') || mimeType.includes('mp3')) encoding = 'MP3'
    else if (mimeType.includes('wav')) encoding = 'LINEAR16'

    const payload = {
      config: {
        encoding,
        sampleRateHertz: 48000,
        languageCode: 'es-ES',
        model: 'default',
        enableAutomaticPunctuation: true,
      },
      audio: {
        content: base64Audio,
      },
    }

    const response = await fetch(
      `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    )

    if (!response.ok) {
      const err = await response.text()
      console.error('Speech API error:', err)
      return NextResponse.json({ error: 'Error en la API de transcripción' }, { status: 500 })
    }

    const data = await response.json()
    const transcript =
      data.results
        ?.map((r: { alternatives?: { transcript?: string }[] }) => r.alternatives?.[0]?.transcript ?? '')
        .join(' ')
        .trim() ?? ''

    return NextResponse.json({ transcript })
  } catch (e) {
    console.error('Speech-to-text error:', e)
    return NextResponse.json({ error: 'Error procesando el audio' }, { status: 500 })
  }
}
