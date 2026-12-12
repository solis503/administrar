import type { Metadata } from 'next'
import LegalLayout, { Operator } from '@/components/LegalLayout'
import { LEGAL } from '@/lib/legal-config'

export const metadata: Metadata = { title: 'Política de Privacidad — FlowStock Pro' }

export default function Privacidad() {
  return (
    <LegalLayout title="Política de Privacidad">
      <p>Esta política explica qué datos personales tratamos, para qué, con quién los compartimos y qué derechos tenés, conforme a la Ley para la Protección de Datos Personales de El Salvador (Decreto Legislativo n.º 144 de 2024). El responsable del tratamiento de los datos de tu cuenta es <Operator />.</p>

      <h2>1. Qué datos recopilamos</h2>
      <ul>
        <li><strong>Cuenta:</strong> correo, nombre del negocio, teléfono (opcional), contraseña (guardada cifrada, nunca en texto legible) y, si entrás con Google, el correo y nombre de esa cuenta. También guardamos la fecha y la versión de estos documentos que aceptaste.</li>
        <li><strong>Empleados:</strong> nombre, correo, rol y permisos que el dueño registra.</li>
        <li><strong>Datos del negocio:</strong> productos y sus fotos, inventario, ventas, pedidos, gastos, proveedores, sucursales, turnos de caja y reportes. Las fotos de productos se guardan con un enlace público para poder mostrarlas; no subas fotos de personas ni datos privados como foto de producto.</li>
        <li><strong>Clientes de tu negocio:</strong> los datos que vos cargues (por ejemplo nombre, teléfono y puntos acumulados).</li>
        <li><strong>Pagos de suscripción:</strong> los comprobantes que subís (imagen o PDF). Se guardan en privado y solo los revisa el administrador del servicio.</li>
        <li><strong>Técnicos:</strong> registros de acceso y errores necesarios para la seguridad y el funcionamiento.</li>
      </ul>

      <h2>2. Para qué los usamos</h2>
      <ul>
        <li>Crear y mantener tu cuenta y prestarte el servicio contratado.</li>
        <li>Verificar pagos y administrar tu suscripción.</li>
        <li>Proteger la plataforma contra fraudes y accesos indebidos.</li>
        <li>Enviarte avisos del servicio (códigos de verificación, seguridad, vencimiento, cambios importantes).</li>
        <li>Cumplir obligaciones legales.</li>
      </ul>
      <p>No vendemos tus datos ni los usamos para publicidad de terceros.</p>

      <h2>3. Base legal</h2>
      <p>Tratamos tus datos porque son necesarios para ejecutar el contrato del servicio, para cumplir obligaciones legales, por nuestro interés legítimo en la seguridad del sistema y, en lo demás, con tu consentimiento, que podés retirar cuando quieras.</p>

      <h2>4. Datos de tus clientes: tu papel y el nuestro</h2>
      <p>Si cargás datos personales de tus propios clientes o empleados, tu negocio es el responsable de ese tratamiento y {LEGAL.brand} actúa como encargado: los guardamos y procesamos solo por cuenta tuya, con medidas de seguridad, y no los usamos para fines propios. Te corresponde informar a esas personas y contar con su autorización cuando la ley lo exija.</p>

      <h2>5. Con quién los compartimos</h2>
      <p>Usamos proveedores que tratan datos solo para prestar su servicio:</p>
      <ul>
        <li><strong>Supabase:</strong> base de datos, autenticación y almacenamiento de archivos.</li>
        <li><strong>Vercel:</strong> alojamiento de la aplicación.</li>
        <li><strong>Google:</strong> inicio de sesión con Google, si lo elegís.</li>
        <li><strong>Resend:</strong> envío de correos del servicio.</li>
      </ul>
      <p>Algunos de estos proveedores operan servidores fuera de El Salvador, por lo que tus datos pueden transferirse y almacenarse en otros países, bajo las medidas contractuales y de seguridad de cada proveedor. También podemos compartir datos con autoridades cuando una ley o una orden válida lo exija.</p>

      <h2>6. Cuánto tiempo los conservamos</h2>
      <p>Mientras tu cuenta esté activa. Si la cerrás, conservamos los datos 30 días para que puedas pedir una copia y luego los eliminamos o anonimizamos, salvo lo que debamos mantener por obligación legal o para defender un reclamo.</p>

      <h2>7. Seguridad</h2>
      <p>Aplicamos medidas técnicas y organizativas: conexión cifrada, separación de datos entre negocios mediante reglas en la base de datos, permisos por rol, contraseñas cifradas y revisiones de seguridad periódicas. Ningún sistema es infalible. Si ocurre una vulneración que ponga en riesgo tus datos, la notificaremos a la Agencia de Ciberseguridad del Estado, a las demás autoridades que indique la ley y a las personas afectadas dentro del plazo legal de 72 horas desde que la conozcamos, e indicaremos qué hacer.</p>

      <h2>8. Tus derechos</h2>
      <p>Podés pedir acceso a tus datos, su rectificación, cancelación o supresión, oposición a ciertos usos, portabilidad, olvido y limitación del tratamiento, y también retirar tu consentimiento. Escribí a <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> desde el correo de tu cuenta, indicando qué querés. Te responderemos dentro de 20 días hábiles, plazo que la ley permite extender una vez cuando hay causa justificada. Si creés que tus derechos no fueron atendidos, podés acudir a la Agencia de Ciberseguridad del Estado, que es la autoridad de protección de datos en El Salvador.</p>

      <h2>9. Menores de edad</h2>
      <p>El servicio es para negocios y personas mayores de edad. No recopilamos a propósito datos de menores; si creés que lo hicimos, avisanos y los eliminaremos.</p>

      <h2>10. Cookies</h2>
      <p>Qué usamos y para qué está en la <a href="/legal/cookies">Política de Cookies</a>.</p>

      <h2>11. Cambios</h2>
      <p>Si cambiamos esta política, publicaremos la nueva versión aquí con su fecha y, si el cambio es importante, te avisaremos.</p>
    </LegalLayout>
  )
}
