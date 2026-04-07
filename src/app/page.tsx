import Link from 'next/link'
import Logo from '@/components/ui/Logo'

const OFICIOS = [
  { icon: '⚡', name: 'Electricistas' },
  { icon: '🔧', name: 'Fontaneros' },
  { icon: '🏗️', name: 'Aparejadores' },
  { icon: '❄️', name: 'Técnicos de climatización' },
  { icon: '🔩', name: 'Técnicos de mantenimiento' },
  { icon: '🪵', name: 'Carpinteros' },
  { icon: '🖌️', name: 'Pintores' },
]

const PASOS = [
  {
    numero: '01',
    titulo: 'Describe el trabajo',
    descripcion: 'Graba una nota de voz o sube fotos del lugar. La IA analiza y entiende el trabajo a realizar.',
  },
  {
    numero: '02',
    titulo: 'La IA genera el presupuesto',
    descripcion: 'En menos de 2 minutos tienes un presupuesto desglosado con tus propias tarifas y precios de mercado.',
  },
  {
    numero: '03',
    titulo: 'Envía al cliente',
    descripcion: 'Descarga el PDF o envía directamente por WhatsApp. El cliente acepta con un solo botón.',
  },
]

const PLANES = [
  {
    nombre: 'Básico',
    precio: '29',
    descripcion: 'Para autónomos que empiezan',
    features: ['30 presupuestos/mes', 'PDF con tu marca', 'Soporte email'],
    cta: '#stripe-basico',
    destacado: false,
  },
  {
    nombre: 'Pro',
    precio: '69',
    descripcion: 'Para técnicos activos',
    features: [
      'Presupuestos ilimitados',
      'Voz + foto IA',
      'Memoria de tus precios',
      'Envío directo WhatsApp',
      'Soporte prioritario',
    ],
    cta: '#stripe-pro',
    destacado: true,
  },
  {
    nombre: 'Empresa',
    precio: '149',
    descripcion: 'Para equipos de técnicos',
    features: [
      'Todo lo del Pro',
      'Hasta 5 usuarios',
      'Panel de gestión',
      'Soporte dedicado',
    ],
    cta: '#stripe-empresa',
    destacado: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(240,238,232,0.06)] bg-bg-primary/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-text-muted hover:text-text-primary transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-amber text-bg-primary text-sm font-semibold rounded-xl hover:bg-amber-light transition-colors"
            >
              Pruébalo gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-amber-dim border border-amber/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" />
            <span className="text-xs text-amber font-medium">7 días gratis • Sin tarjeta de crédito</span>
          </div>
          <h1 className="font-syne font-bold text-5xl md:text-6xl lg:text-7xl leading-tight mb-6">
            Genera presupuestos
            <br />
            <span className="text-amber">en 2 minutos</span>
          </h1>
          <p className="text-lg md:text-xl text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Describe el trabajo por voz o sube fotos. La IA genera el presupuesto con tus tarifas.
            Lo envías al cliente por WhatsApp. Él acepta con un botón.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-4 bg-amber text-bg-primary font-semibold rounded-xl hover:bg-amber-light transition-all shadow-lg shadow-amber/20 text-base"
            >
              Empezar gratis
            </Link>
            <a
              href="#como-funciona"
              className="px-8 py-4 bg-bg-secondary text-text-primary border border-[rgba(245,166,35,0.15)] font-medium rounded-xl hover:border-amber/40 transition-all text-base"
            >
              Ver cómo funciona
            </a>
          </div>
        </div>
      </section>

      {/* Oficios */}
      <section className="py-12 px-4 border-y border-[rgba(240,238,232,0.06)]">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-sm text-text-muted mb-8">Para profesionales de oficios técnicos</p>
          <div className="flex flex-wrap justify-center gap-4">
            {OFICIOS.map((o) => (
              <div
                key={o.name}
                className="flex items-center gap-2 bg-bg-secondary border border-[rgba(245,166,35,0.1)] rounded-full px-4 py-2"
              >
                <span>{o.icon}</span>
                <span className="text-sm text-text-muted">{o.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-syne font-bold text-4xl mb-4">Cómo funciona</h2>
            <p className="text-text-muted max-w-xl mx-auto">
              Del trabajo al presupuesto enviado en menos de 2 minutos
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {PASOS.map((paso) => (
              <div key={paso.numero} className="relative">
                <div className="bg-bg-secondary rounded-2xl border border-[rgba(245,166,35,0.1)] p-8 h-full">
                  <div className="font-syne font-bold text-5xl text-amber/20 mb-4">{paso.numero}</div>
                  <h3 className="font-syne font-semibold text-xl text-text-primary mb-3">{paso.titulo}</h3>
                  <p className="text-text-muted text-sm leading-relaxed">{paso.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problema / Solución */}
      <section className="py-24 px-4 bg-bg-secondary">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-syne font-bold text-3xl mb-6">
                El problema que nadie ha resuelto bien
              </h2>
              <div className="space-y-4">
                {[
                  'Entre 30 min y 2 horas por presupuesto manual',
                  'No sé qué precio poner en trabajos complejos',
                  'Uso ChatGPT para orientarme y luego copio a Word',
                  'El cliente no acepta porque el presupuesto no es profesional',
                ].map((p) => (
                  <div key={p} className="flex items-start gap-3">
                    <span className="text-red-400 mt-0.5">✗</span>
                    <span className="text-text-muted text-sm">{p}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-syne font-bold text-3xl mb-6 text-amber">
                Lo que hace Voltio
              </h2>
              <div className="space-y-4">
                {[
                  'Presupuesto generado y enviado en 2 minutos',
                  'IA con tus propias tarifas y precios de mercado',
                  'PDF profesional con tu logo listo para enviar',
                  'El cliente acepta o rechaza desde el móvil',
                ].map((s) => (
                  <div key={s} className="flex items-start gap-3">
                    <span className="text-green-400 mt-0.5">✓</span>
                    <span className="text-text-primary text-sm">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonio */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-bg-secondary rounded-2xl border border-amber/20 p-10">
            <p className="text-xl text-text-primary font-medium leading-relaxed mb-8">
              &ldquo;Usaba ChatGPT para los precios y luego tardaba una hora en pasar todo a Excel.
              Con Voltio lo tengo listo antes de salir del trabajo.&rdquo;
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-dim border border-amber/20 flex items-center justify-center font-syne font-bold text-amber">
                D
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-text-primary">Diego M.</p>
                <p className="text-xs text-text-muted">Electricista autónomo • Valladolid</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Precios */}
      <section id="precios" className="py-24 px-4 bg-bg-secondary">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-syne font-bold text-4xl mb-4">Precios</h2>
            <p className="text-text-muted">7 días gratis para empezar. Sin tarjeta de crédito.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANES.map((plan) => (
              <div
                key={plan.nombre}
                className={[
                  'rounded-2xl border p-8 flex flex-col',
                  plan.destacado
                    ? 'bg-amber-dim border-amber/40 relative'
                    : 'bg-bg-primary border-[rgba(245,166,35,0.1)]',
                ].join(' ')}
              >
                {plan.destacado && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-amber text-bg-primary text-xs font-semibold px-3 py-1 rounded-full">
                      Más popular
                    </span>
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-syne font-bold text-xl mb-1">{plan.nombre}</h3>
                  <p className="text-text-muted text-sm">{plan.descripcion}</p>
                </div>
                <div className="mb-6">
                  <span className="font-syne font-bold text-4xl text-text-primary">{plan.precio}€</span>
                  <span className="text-text-muted text-sm">/mes</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-text-muted">
                      <span className="text-green-400">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={[
                    'w-full text-center py-3 rounded-xl font-semibold text-sm transition-colors',
                    plan.destacado
                      ? 'bg-amber text-bg-primary hover:bg-amber-light'
                      : 'bg-bg-tertiary text-text-primary border border-[rgba(245,166,35,0.15)] hover:border-amber/40',
                  ].join(' ')}
                >
                  Empezar 7 días gratis
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-syne font-bold text-4xl mb-4">
            Empieza a ahorrar tiempo hoy
          </h2>
          <p className="text-text-muted mb-8">
            Más de 10 técnicos en beta activa. Únete y genera tu primer presupuesto en 2 minutos.
          </p>
          <Link
            href="/register"
            className="inline-block px-10 py-4 bg-amber text-bg-primary font-semibold rounded-xl hover:bg-amber-light transition-all shadow-lg shadow-amber/20 text-base"
          >
            Pruébalo gratis 7 días
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[rgba(240,238,232,0.06)] py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-6 text-sm text-text-muted">
            <Link href="/aviso-legal" className="hover:text-text-primary transition-colors">Aviso legal</Link>
            <Link href="/privacidad" className="hover:text-text-primary transition-colors">Privacidad</Link>
            <Link href="/cookies" className="hover:text-text-primary transition-colors">Cookies</Link>
          </div>
          <p className="text-xs text-text-muted">© 2026 Voltio. España.</p>
        </div>
      </footer>
    </div>
  )
}
