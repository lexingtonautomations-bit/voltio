import Link from 'next/link'
import Logo from '@/components/ui/Logo'

export default function AvisoLegalPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <nav className="border-b border-[rgba(240,238,232,0.06)] px-4 h-14 flex items-center">
        <Link href="/"><Logo /></Link>
      </nav>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-sm text-text-muted leading-relaxed">
        <h1 className="font-syne font-bold text-3xl text-text-primary">Aviso Legal</h1>
        <p>Última actualización: enero de 2026</p>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">1. Identificación del titular</h2>
          <p>En cumplimiento con la Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa que el titular del sitio web voltio.app es una empresa española con domicilio en España.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">2. Objeto y ámbito de aplicación</h2>
          <p>El presente aviso legal regula el acceso y la utilización del servicio Voltio, plataforma SaaS de generación de presupuestos con inteligencia artificial para autónomos de oficios técnicos.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">3. Condiciones de uso</h2>
          <p>El acceso a Voltio atribuye a quien lo realiza la condición de usuario. El usuario se compromete a hacer un uso adecuado de los contenidos y servicios que se ofrecen, no utilizándolos para actividades ilícitas o contrarias a la buena fe.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">4. Propiedad intelectual e industrial</h2>
          <p>Todos los contenidos del sitio web, entendiendo por estos, a título meramente enunciativo, los textos, fotografías, gráficos, imágenes, iconos, tecnología, software, así como su diseño gráfico y códigos fuente, constituyen una obra cuya propiedad pertenece a Voltio.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">5. Responsabilidad</h2>
          <p>Voltio no se responsabiliza de los daños y perjuicios de cualquier naturaleza que pudieran derivarse del acceso o uso de los contenidos de la web, ni de la exactitud o actualidad de los presupuestos generados mediante inteligencia artificial, que tienen carácter meramente orientativo.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">6. Ley aplicable y jurisdicción</h2>
          <p>Las relaciones entre Voltio y el usuario se regirán por la normativa española vigente. Para la resolución de conflictos derivados o relacionados con el uso de este servicio, ambas partes se someten a los Juzgados y Tribunales españoles.</p>
        </section>
      </div>
    </div>
  )
}
