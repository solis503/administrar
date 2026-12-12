import type { Metadata } from 'next'
import LegalLayout, { Operator } from '@/components/LegalLayout'
import { LEGAL } from '@/lib/legal-config'
import { PLAN_PRICES } from '@/lib/subscription'

export const metadata: Metadata = { title: 'Términos y Condiciones — FlowStock Pro' }

export default function Terminos() {
  return (
    <LegalLayout title="Términos y Condiciones de Uso">
      <p>Estos términos regulan el uso de {LEGAL.brand} ({LEGAL.site}), un servicio en línea para administrar ventas, inventario, pedidos, clientes, gastos y reportes de un negocio. El servicio lo presta <Operator /> (el &quot;Proveedor&quot;). Al crear una cuenta o usar el servicio, aceptás estas condiciones. Si no estás de acuerdo, no uses la plataforma.</p>

      <h2>1. Quién puede usar el servicio</h2>
      <p>Tenés que ser mayor de edad y tener capacidad legal para contratar, o actuar en nombre de un negocio que te autorice. Sos responsable de la veracidad de los datos con los que te registrás.</p>

      <h2>2. Cuenta, empleados y seguridad</h2>
      <p>Cada cuenta pertenece a un negocio. El dueño puede crear usuarios para sus empleados (gerentes o vendedores) y decidir qué permisos tiene cada uno. Vos respondés por lo que se haga con tu cuenta y con las de tu equipo: guardá tus contraseñas, no las compartas y avisanos de inmediato si sospechás un acceso no autorizado.</p>

      <h2>3. Prueba gratis, precios y pagos</h2>
      <ul>
        <li>Cada negocio nuevo recibe una prueba gratis de 7 días.</li>
        <li>Planes vigentes: mensual a ${PLAN_PRICES.monthly} y anual a ${PLAN_PRICES.annual}, en dólares de los Estados Unidos. Los precios pueden cambiar; cualquier cambio se te avisará antes y no afectará el período que ya pagaste.</li>
        <li>El pago se hace por transferencia o depósito, subiendo el comprobante dentro de la app. Lo revisamos manualmente y, al aprobarlo, se extiende tu período. No hay cobros automáticos ni renovaciones sin que vos pagues.</li>
        <li>Si el período vence sin pago, el acceso se limita hasta que renueves. Tus datos se conservan según la sección 9.</li>
      </ul>

      <h2>4. Devoluciones</h2>
      <p>Por la naturaleza digital del servicio, los pagos de períodos ya activados no son reembolsables, salvo que hayamos cobrado por error, cobrado de más, o no podamos prestarte el servicio por causas atribuibles al Proveedor. En esos casos escribinos a {LEGAL.contactEmail} con tu comprobante y lo resolvemos o te devolvemos lo que corresponda. Esto no limita los derechos irrenunciables que la Ley de Protección al Consumidor te reconozca.</p>

      <h2>5. Lo que debés y no debés hacer</h2>
      <ul>
        <li>Usar la plataforma solo para actividades lícitas y con datos que tengas derecho a manejar.</li>
        <li>No intentar acceder a datos de otros negocios, vulnerar la seguridad, hacer ingeniería inversa, ni sobrecargar el servicio con automatizaciones abusivas.</li>
        <li>No subir comprobantes falsos ni contenido ilegal. Podemos suspender cuentas que lo hagan.</li>
      </ul>

      <h2>6. Tus datos y los de tus clientes</h2>
      <p>Los datos que cargás (productos, ventas, pedidos, clientes, gastos, empleados) son tuyos. Nos das permiso para almacenarlos y procesarlos únicamente para prestarte el servicio. Si guardás datos personales de tus clientes o empleados, vos sos quien decide para qué se usan y quien debe tener su autorización cuando la ley lo exija; nosotros actuamos como encargados del tratamiento, según se explica en la <a href="/legal/privacidad">Política de Privacidad</a>.</p>

      <h2>7. Responsabilidad fiscal y contable</h2>
      <p>{LEGAL.brand} es una herramienta de gestión interna. Los tickets, reportes y cierres de caja que genera <strong>no sustituyen los documentos tributarios electrónicos ni la contabilidad formal</strong>. Cumplir con el Ministerio de Hacienda, la facturación electrónica y el resto de tus obligaciones legales es responsabilidad exclusiva de tu negocio. Revisá siempre los números antes de tomar decisiones o presentar declaraciones.</p>

      <h2>8. Disponibilidad y respaldos</h2>
      <p>Nos esforzamos por mantener el servicio disponible, pero no garantizamos que funcione sin interrupciones ni errores, ya que depende de proveedores externos y de tu conexión a internet. Hacemos mantenimiento y mejoras que pueden causar pausas breves. Te recomendamos exportar tus reportes con regularidad como respaldo propio.</p>

      <h2>9. Terminación y conservación de datos</h2>
      <p>Podés dejar de usar el servicio cuando quieras y pedir que cerremos tu cuenta escribiendo a {LEGAL.contactEmail} desde el correo de la cuenta. Podemos suspender o cancelar una cuenta que incumpla estos términos, con aviso cuando sea posible. Si cerrás tu cuenta o queda inactiva, conservaremos tus datos por 30 días para que puedas pedir una copia; después se eliminan o anonimizan, salvo lo que debamos guardar por obligación legal.</p>

      <h2>10. Propiedad intelectual</h2>
      <p>El software, el diseño y la marca {LEGAL.brand} pertenecen al Proveedor. Te damos una licencia limitada, no exclusiva e intransferible para usarlo mientras tengas acceso. Lo que vos cargás sigue siendo tuyo.</p>

      <h2>11. Limitación de responsabilidad</h2>
      <p>En la medida que la ley lo permita, el Proveedor no responde por pérdidas indirectas, lucro cesante ni por decisiones de negocio basadas en la información de la plataforma, y su responsabilidad total frente a vos se limita a lo que hayas pagado por el servicio en los 12 meses anteriores al hecho. Esta limitación no aplica en caso de dolo o culpa grave, ni donde la ley no permita limitarla.</p>

      <h2>12. Cambios a estos términos</h2>
      <p>Podemos actualizar estas condiciones. Si el cambio es importante te avisaremos por correo o dentro de la app, y seguir usando el servicio después de la fecha indicada implica que lo aceptás. La versión vigente siempre está en esta página.</p>

      <h2>13. Ley aplicable y contacto</h2>
      <p>Estos términos se rigen por las leyes de la República de El Salvador. Para cualquier controversia, las partes se someten a los tribunales competentes de {LEGAL.jurisdiction}, sin perjuicio de tus derechos ante la Defensoría del Consumidor cuando te correspondan. Para dudas, reclamos o ejercer cualquier derecho, escribinos a <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>.</p>
    </LegalLayout>
  )
}
