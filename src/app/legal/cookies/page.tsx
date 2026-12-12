import type { Metadata } from 'next'
import LegalLayout from '@/components/LegalLayout'
import { LEGAL } from '@/lib/legal-config'

export const metadata: Metadata = { title: 'Política de Cookies — FlowStock Pro' }

export default function Cookies() {
  return (
    <LegalLayout title="Política de Cookies">
      <p>Las cookies son pequeños archivos que el navegador guarda en tu dispositivo. {LEGAL.brand} usa únicamente las que necesita para funcionar. <strong>No usamos cookies de publicidad ni de seguimiento de terceros.</strong></p>

      <h2>Qué usamos</h2>
      <ul>
        <li><strong>Sesión (necesarias):</strong> cookies de Supabase (su nombre empieza con <code>sb-</code>) que mantienen tu sesión iniciada y la renuevan. Sin ellas no podrías entrar a la app.</li>
        <li><strong>Funcionamiento (necesario):</strong> almacenamiento local del navegador para recordar la sucursal que elegiste, que ya cerraste este aviso y evitar que el inicio de sesión se repita en bucle. También usamos un service worker que guarda en tu dispositivo solo archivos públicos de la app (íconos, estilos y código) para que cargue más rápido; nunca guarda datos de tu negocio.</li>
        <li><strong>Inicio con Google (opcional):</strong> si elegís entrar con Google, esa empresa puede usar sus propias cookies durante el inicio de sesión, bajo su política.</li>
      </ul>

      <h2>Por qué no pedimos consentimiento</h2>
      <p>Las cookies estrictamente necesarias para prestar el servicio que pedís no requieren tu aceptación previa. Si en el futuro agregáramos analítica o publicidad, te pediremos permiso antes y actualizaremos esta página.</p>

      <h2>Cómo controlarlas</h2>
      <p>Podés borrar o bloquear cookies desde la configuración de tu navegador. Si bloqueás las de sesión, no vas a poder iniciar sesión.</p>

      <h2>Contacto</h2>
      <p>Dudas: <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>. Más sobre el tratamiento de datos en la <a href="/legal/privacidad">Política de Privacidad</a>.</p>
    </LegalLayout>
  )
}
