import Link from 'next/link'
import Logo from '@/components/ui/Logo'

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <nav className="border-b border-[rgba(240,238,232,0.06)] px-4 h-14 flex items-center">
        <Link href="/"><Logo /></Link>
      </nav>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-sm text-text-muted leading-relaxed">
        <h1 className="font-syne font-bold text-3xl text-text-primary">Política de Cookies</h1>
        <p>Última actualización: enero de 2026</p>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">¿Qué son las cookies?</h2>
          <p>Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un sitio web. Se usan para que el sitio web recuerde tus preferencias y sesión.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">Cookies que usamos</h2>
          <div className="bg-bg-secondary rounded-xl border border-[rgba(245,166,35,0.1)] overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[rgba(240,238,232,0.06)]">
                  <th className="px-4 py-3 text-left text-text-muted">Cookie</th>
                  <th className="px-4 py-3 text-left text-text-muted">Tipo</th>
                  <th className="px-4 py-3 text-left text-text-muted">Propósito</th>
                  <th className="px-4 py-3 text-left text-text-muted">Duración</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[rgba(240,238,232,0.04)]">
                  <td className="px-4 py-3 text-text-primary">session</td>
                  <td className="px-4 py-3">Técnica</td>
                  <td className="px-4 py-3">Mantener la sesión iniciada</td>
                  <td className="px-4 py-3">Sesión</td>
                </tr>
                <tr className="border-b border-[rgba(240,238,232,0.04)]">
                  <td className="px-4 py-3 text-text-primary">firebase-*</td>
                  <td className="px-4 py-3">Técnica</td>
                  <td className="px-4 py-3">Autenticación Firebase</td>
                  <td className="px-4 py-3">1 año</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">Cookies de terceros</h2>
          <p>No usamos cookies de publicidad, seguimiento de terceros ni redes sociales. Las únicas cookies de terceros son las necesarias para el funcionamiento de Firebase (Google) para la autenticación.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">Analíticas sin cookies</h2>
          <p>Para el análisis de uso del servicio utilizamos Umami Analytics, una herramienta de analítica que <strong className="text-text-primary">no usa cookies</strong> y cumple con el RGPD sin necesitar consentimiento adicional.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">Cómo gestionar las cookies</h2>
          <p>Puedes configurar tu navegador para rechazar las cookies técnicas, aunque esto puede afectar al funcionamiento del servicio (no podrás iniciar sesión). La mayoría de navegadores incluyen opciones para gestionar las cookies en sus ajustes.</p>
        </section>
      </div>
    </div>
  )
}
