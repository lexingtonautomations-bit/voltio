'use client'

import { useState, useRef, useCallback } from 'react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'

interface Props {
  onNext: (data: { transcripcion: string; fotosUrls: string[]; notas: string }) => void
  onBack: () => void
}

type Mode = 'voz' | 'foto'

export default function Step2Trabajo({ onNext, onBack }: Props) {
  const { user } = useAuth()
  const [mode, setMode] = useState<Mode>('voz')

  // Voice
  const [recording, setRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const [transcripcion, setTranscripcion] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  // Photos
  const [fotos, setFotos] = useState<{ file: File; preview: string }[]>([])
  const [uploading, setUploading] = useState(false)
  const [fotosUrls, setFotosUrls] = useState<string[]>([])
  const dropRef = useRef<HTMLDivElement>(null)

  // Notes
  const [notas, setNotas] = useState('')

  // ── Voice ─────────────────────────────────────────────────────────────────

  async function startRecording() {
    chunksRef.current = []
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    mr.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop())
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      await transcribeAudio(blob)
    }
    mr.start()
    mediaRecorderRef.current = mr
    setRecording(true)
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  async function transcribeAudio(blob: Blob) {
    setTranscribing(true)
    try {
      const formData = new FormData()
      formData.append('audio', blob, 'recording.webm')
      const res = await fetch('/api/speech-to-text', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      setTranscripcion(data.transcript ?? '')
    } catch {
      setTranscripcion('')
    } finally {
      setTranscribing(false)
    }
  }

  // ── Photos ────────────────────────────────────────────────────────────────

  function addFiles(files: FileList | null) {
    if (!files) return
    const newFotos = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 10 - fotos.length)
      .map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }))
    setFotos((prev) => [...prev, ...newFotos].slice(0, 10))
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    addFiles(e.dataTransfer.files)
  }, [fotos])

  function removePhoto(i: number) {
    setFotos((prev) => {
      URL.revokeObjectURL(prev[i].preview)
      return prev.filter((_, idx) => idx !== i)
    })
  }

  async function uploadPhotos(): Promise<string[]> {
    if (!user || fotos.length === 0) return []
    setUploading(true)
    const urls: string[] = []
    for (const { file } of fotos) {
      const storageRef = ref(storage, `presupuestos/${user.uid}/${Date.now()}-${file.name}`)
      await uploadBytes(storageRef, file)
      const url = await getDownloadURL(storageRef)
      urls.push(url)
    }
    setFotosUrls(urls)
    setUploading(false)
    return urls
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  async function handleSubmit() {
    let urls = fotosUrls
    if (mode === 'foto' && fotos.length > 0 && urls.length === 0) {
      urls = await uploadPhotos()
    }
    onNext({ transcripcion, fotosUrls: urls, notas })
  }

  const canContinue = transcripcion.trim().length > 0 || fotos.length > 0 || notas.trim().length > 0

  return (
    <div className="space-y-5">
      {/* Mode tabs */}
      <div className="flex gap-1 bg-bg-tertiary rounded-xl p-1">
        {(['voz', 'foto'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={[
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2',
              mode === m ? 'bg-amber text-bg-primary' : 'text-text-muted hover:text-text-primary',
            ].join(' ')}
          >
            {m === 'voz' ? (
              <>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                Nota de voz
              </>
            ) : (
              <>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Fotos
              </>
            )}
          </button>
        ))}
      </div>

      {/* Voice mode */}
      {mode === 'voz' && (
        <div className="space-y-4">
          <div className="flex flex-col items-center py-8">
            <button
              onClick={recording ? stopRecording : startRecording}
              disabled={transcribing}
              className={[
                'w-20 h-20 rounded-full flex items-center justify-center transition-all',
                recording
                  ? 'bg-red-500 animate-pulse-amber shadow-lg shadow-red-500/30'
                  : 'bg-amber hover:bg-amber-light shadow-lg shadow-amber/30',
              ].join(' ')}
            >
              {recording ? (
                <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="1" />
                </svg>
              ) : (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>
            <p className="text-sm text-text-muted mt-3">
              {transcribing
                ? 'Transcribiendo...'
                : recording
                  ? 'Grabando... toca para parar'
                  : 'Toca para grabar'}
            </p>
          </div>

          {(transcribing || transcripcion) && (
            <Textarea
              label="Transcripción (puedes editar)"
              rows={5}
              value={transcripcion}
              onChange={(e) => setTranscripcion(e.target.value)}
              placeholder="La transcripción aparecerá aquí..."
            />
          )}
        </div>
      )}

      {/* Photo mode */}
      {mode === 'foto' && (
        <div className="space-y-4">
          <div
            ref={dropRef}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-[rgba(245,166,35,0.2)] rounded-xl p-8 text-center hover:border-amber/40 transition-colors cursor-pointer"
            onClick={() => document.getElementById('foto-input')?.click()}
          >
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-text-muted mx-auto mb-3">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm text-text-muted">
              Arrastra fotos o{' '}
              <span className="text-amber">haz clic para seleccionar</span>
            </p>
            <p className="text-xs text-text-muted/60 mt-1">JPG, PNG, HEIC • Máximo 10 fotos</p>
            <input
              id="foto-input"
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
          </div>

          {fotos.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {fotos.map((f, i) => (
                <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-bg-tertiary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.preview} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removePhoto(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Extra notes */}
      <Textarea
        label="Notas adicionales (opcional)"
        rows={3}
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
        placeholder="Cualquier detalle relevante para el presupuesto..."
      />

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>← Atrás</Button>
        <Button onClick={handleSubmit} disabled={!canContinue} loading={uploading} size="lg">
          Generar presupuesto →
        </Button>
      </div>
    </div>
  )
}
