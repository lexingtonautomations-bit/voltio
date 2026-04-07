import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from '@react-pdf/renderer'

// Register fonts
Font.register({
  family: 'Syne',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/syne/v22/8vIS7w4qzmVxsWxjBZRjr0FKM_04uQ.woff2',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/syne/v22/8vIS7w4qzmVxsWxjBZRjr0FKM_0kuQ.woff2',
      fontWeight: 700,
    },
  ],
})

Font.register({
  family: 'DM Sans',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/dmsans/v14/rP2Hp2ywxg089UriCZOIHTWEBlwu8Q.woff2',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/dmsans/v14/rP2Hp2ywxg089UriCZOIHTWEBlwu8Qx3.woff2',
      fontWeight: 500,
    },
  ],
})

const AMBER = '#F5A623'
const BG_DARK = '#0A0A0F'
const TEXT_LIGHT = '#F0EEE8'
const TEXT_MUTED = '#7A7A8A'

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#ffffff',
    fontFamily: 'DM Sans',
    fontSize: 10,
    color: '#1a1a1a',
    padding: 48,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: AMBER,
  },
  logoArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  techName: {
    fontFamily: 'Syne',
    fontSize: 16,
    fontWeight: 700,
    color: BG_DARK,
  },
  techOficio: {
    fontSize: 10,
    color: TEXT_MUTED,
    marginTop: 2,
  },
  techContact: {
    fontSize: 9,
    color: TEXT_MUTED,
    marginTop: 1,
  },
  presupuestoInfo: {
    alignItems: 'flex-end',
  },
  presupuestoTitle: {
    fontFamily: 'Syne',
    fontSize: 20,
    fontWeight: 700,
    color: BG_DARK,
  },
  presupuestoNumber: {
    fontSize: 10,
    color: TEXT_MUTED,
    marginTop: 2,
  },
  presupuestoDate: {
    fontSize: 9,
    color: TEXT_MUTED,
    marginTop: 1,
  },
  // Client section
  clientSection: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 28,
  },
  clientBox: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 14,
  },
  sectionLabel: {
    fontSize: 8,
    fontWeight: 500,
    color: TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  clientName: {
    fontFamily: 'Syne',
    fontSize: 12,
    fontWeight: 700,
    color: BG_DARK,
    marginBottom: 2,
  },
  clientDetail: {
    fontSize: 9,
    color: '#4a4a4a',
    marginTop: 1,
  },
  // Table
  table: {
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: BG_DARK,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  tableHeaderText: {
    color: TEXT_LIGHT,
    fontSize: 8,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tableRowAlt: {
    backgroundColor: '#fafafa',
  },
  colDescription: {
    flex: 3,
  },
  colSmall: {
    flex: 1,
    textAlign: 'right',
  },
  cellText: {
    fontSize: 9,
    color: '#2a2a2a',
  },
  cellMuted: {
    fontSize: 9,
    color: TEXT_MUTED,
  },
  manoObraRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#fff8ec',
    borderBottomWidth: 1,
    borderBottomColor: '#fde8b0',
  },
  // Totals
  totalsSection: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    marginBottom: 24,
  },
  totalsBox: {
    width: 200,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    overflow: 'hidden',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 9,
    color: TEXT_MUTED,
  },
  totalValue: {
    fontSize: 9,
    color: '#2a2a2a',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: BG_DARK,
  },
  grandTotalLabel: {
    fontFamily: 'Syne',
    fontSize: 11,
    fontWeight: 700,
    color: TEXT_LIGHT,
  },
  grandTotalValue: {
    fontFamily: 'Syne',
    fontSize: 14,
    fontWeight: 700,
    color: AMBER,
  },
  // Notes
  notesSection: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 14,
    marginBottom: 24,
  },
  notesText: {
    fontSize: 9,
    color: '#4a4a4a',
    lineHeight: 1.5,
  },
  // Footer
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: TEXT_MUTED,
    flex: 1,
    lineHeight: 1.4,
  },
  footerBrand: {
    fontSize: 8,
    color: AMBER,
    fontFamily: 'Syne',
    fontWeight: 700,
  },
})

interface PresupuestoPDFProps {
  presupuesto: {
    numero: number
    createdAt: { toDate: () => Date } | { seconds: number }
    cliente: { nombre: string; telefono?: string; email?: string; direccion?: string }
    tipoTrabajo: string
    partidas: { descripcion: string; unidades: number; precioUnit: number; total: number }[]
    horasManoObra: number
    precioHora: number
    totalManoObra: number
    subtotal: number
    iva: number
    total: number
    notas?: string
  }
  userData: {
    nombre?: string
    nombreEmpresa?: string
    oficio?: string
    telefono?: string
    email?: string
    nif?: string
    logoUrl?: string
    pdfConfig?: {
      mostrarLogo?: boolean
      mostrarNif?: boolean
      piePagina?: string
      condicionesPago?: string
    }
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(ts: { toDate?: () => Date; seconds?: number }) {
  if (ts.toDate) return ts.toDate().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
  if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
  return ''
}

export default function PresupuestoPDF({ presupuesto, userData }: PresupuestoPDFProps) {
  const showLogo = userData?.pdfConfig?.mostrarLogo !== false
  const showNif = userData?.pdfConfig?.mostrarNif !== false
  const footer = userData?.pdfConfig?.piePagina ?? ''
  const condiciones = userData?.pdfConfig?.condicionesPago ?? ''

  return (
    <Document
      title={`Presupuesto #${presupuesto.numero}`}
      author={userData?.nombreEmpresa ?? userData?.nombre ?? 'Voltio'}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoArea}>
            {showLogo && userData?.logoUrl && (
              <Image src={userData.logoUrl} style={styles.logoImage} />
            )}
            <View>
              <Text style={styles.techName}>
                {userData?.nombreEmpresa ?? userData?.nombre ?? ''}
              </Text>
              <Text style={styles.techOficio}>{userData?.oficio ?? ''}</Text>
              {userData?.telefono && (
                <Text style={styles.techContact}>{userData.telefono}</Text>
              )}
              {userData?.email && (
                <Text style={styles.techContact}>{userData.email}</Text>
              )}
              {showNif && userData?.nif && (
                <Text style={styles.techContact}>NIF: {userData.nif}</Text>
              )}
            </View>
          </View>
          <View style={styles.presupuestoInfo}>
            <Text style={styles.presupuestoTitle}>PRESUPUESTO</Text>
            <Text style={styles.presupuestoNumber}>Nº {presupuesto.numero}</Text>
            <Text style={styles.presupuestoDate}>{formatDate(presupuesto.createdAt)}</Text>
          </View>
        </View>

        {/* Client + Work */}
        <View style={styles.clientSection}>
          <View style={styles.clientBox}>
            <Text style={styles.sectionLabel}>Para</Text>
            <Text style={styles.clientName}>{presupuesto.cliente.nombre}</Text>
            {presupuesto.cliente.telefono && (
              <Text style={styles.clientDetail}>{presupuesto.cliente.telefono}</Text>
            )}
            {presupuesto.cliente.email && (
              <Text style={styles.clientDetail}>{presupuesto.cliente.email}</Text>
            )}
            {presupuesto.cliente.direccion && (
              <Text style={styles.clientDetail}>{presupuesto.cliente.direccion}</Text>
            )}
          </View>
          <View style={styles.clientBox}>
            <Text style={styles.sectionLabel}>Trabajo</Text>
            <Text style={styles.clientName}>{presupuesto.tipoTrabajo}</Text>
          </View>
        </View>

        {/* Partidas table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDescription]}>Descripción</Text>
            <Text style={[styles.tableHeaderText, styles.colSmall]}>Uds.</Text>
            <Text style={[styles.tableHeaderText, styles.colSmall]}>P. Unit.</Text>
            <Text style={[styles.tableHeaderText, styles.colSmall]}>Total</Text>
          </View>
          {presupuesto.partidas.map((p, i) => (
            <View key={i} style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.cellText, styles.colDescription]}>{p.descripcion}</Text>
              <Text style={[styles.cellMuted, styles.colSmall]}>{p.unidades}</Text>
              <Text style={[styles.cellMuted, styles.colSmall]}>{formatCurrency(p.precioUnit)}</Text>
              <Text style={[styles.cellText, styles.colSmall]}>{formatCurrency(p.total)}</Text>
            </View>
          ))}
          <View style={styles.manoObraRow}>
            <Text style={[styles.cellText, styles.colDescription]}>Mano de obra</Text>
            <Text style={[styles.cellMuted, styles.colSmall]}>{presupuesto.horasManoObra}h</Text>
            <Text style={[styles.cellMuted, styles.colSmall]}>{formatCurrency(presupuesto.precioHora)}/h</Text>
            <Text style={[styles.cellText, styles.colSmall]}>{formatCurrency(presupuesto.totalManoObra)}</Text>
          </View>
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatCurrency(presupuesto.subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>IVA (21%)</Text>
              <Text style={styles.totalValue}>{formatCurrency(presupuesto.iva)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>TOTAL</Text>
              <Text style={styles.grandTotalValue}>{formatCurrency(presupuesto.total)}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {presupuesto.notas && (
          <View style={styles.notesSection}>
            <Text style={[styles.sectionLabel, { marginBottom: 6 }]}>Notas</Text>
            <Text style={styles.notesText}>{presupuesto.notas}</Text>
          </View>
        )}

        {/* Conditions */}
        {condiciones && (
          <View style={[styles.notesSection, { marginTop: 0 }]}>
            <Text style={[styles.sectionLabel, { marginBottom: 6 }]}>Condiciones de pago</Text>
            <Text style={styles.notesText}>{condiciones}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{footer}</Text>
          <Text style={styles.footerBrand}>Voltio</Text>
        </View>
      </Page>
    </Document>
  )
}
