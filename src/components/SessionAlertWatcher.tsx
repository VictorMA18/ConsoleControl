import { useSessionAlerts } from '../hooks/useSessionAlerts';
import type { SessionAlert } from '../services/sessionAlerts';

// Revisa cada segundo si alguna sesión entra en alerta (HU-004). Va en su propio componente, que no
// dibuja nada: así solo él se actualiza cada segundo y no la pantalla entera del muro (T15).
export function SessionAlertWatcher({ onAlert }: { onAlert: (alert: SessionAlert) => void }) {
  useSessionAlerts(onAlert);
  return null;
}
