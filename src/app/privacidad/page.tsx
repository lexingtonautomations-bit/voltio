import Link from 'next/link'
import Logo from '@/components/ui/Logo'

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <nav className="border-b border-[rgba(240,238,232,0.06)] px-4 h-14 flex items-center">
        <Link href="/"><Logo /></Link>
      </nav>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-sm text-text-muted leading-relaxed">
        <h1 className="font-syne font-bold text-3xl text-text-primary">Política de Privacidad</h1>
        <p>Última actualización: enero de 2026</p>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">1. Responsable del tratamiento</h2>
          <p>Voltio es el responsable del tratamiento de los datos personales recogidos a través de este servicio, de conformidad con el Reglamento General de Protección de Datos (RGPD) y la Ley Orgánica de Protección de Datos y garantía de los derechos digitales (LOPDGDD).</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">2. Datos que recogemos</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Datos de registro: nombre, email, teléfono, oficio, NIF, dirección fiscal</li>
            <li>Datos de clientes: nombre, teléfono, email, dirección del trabajo</li>
            <li>Datos de uso: presupuestos generados, tarifas configuradas</li>
            <li>Archivos multimedia: fotos de obra, logo de empresa</li>
            <li>Datos de pago: procesados por Stripe, no almacenamos datos de tarjeta</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">3. Finalidad del tratamiento</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Prestación del servicio de generación de presupuestos</li>
            <li>Gestión de la relación contractual y facturación</li>
            <li>Mejora del servicio y entrenamiento de modelos de IA</li>
            <li>Comunicaciones transaccionales relacionadas con el servicio</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">4. Base legal</h2>
          <p>El tratamiento de datos se basa en la ejecución del contrato de prestación de servicios (art. 6.1.b RGPD) y el interés legítimo para la mejora del servicio (art. 6.1.f RGPD).</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">5. Terceros proveedores</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Firebase (Google): almacenamiento de datos y autenticación</li>
            <li>Google Gemini: procesamiento de IA para generación de presupuestos</li>
            <li>Stripe: procesamiento de pagos</li>
            <li>Resend: envío de emails transaccionales</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">6. Derechos del usuario</h2>
          <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación, portabilidad y oposición escribiendo a nuestro email de contacto. Tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (aepd.es).</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-syne font-semibold text-lg text-text-primary">7. Conservación de datos</h2>
          <p>Los datos se conservan mientras el usuario mantenga una cuenta activa. Tras la cancelación, se eliminan en un plazo máximo de 30 días, salvo obligación legal de conservación.</p>
        </section>
      </div>
    </div>
  )
}
