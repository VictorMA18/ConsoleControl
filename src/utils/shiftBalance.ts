import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react-native';

// Cómo se nombra y se ve el resultado de un arqueo (HU-007).
export const BALANCE_LABELS = {
  conforme: 'Conforme',
  faltante: 'Faltante',
  sobrante: 'Sobrante',
} as const;

export const BALANCE_LOOK = {
  conforme: { box: 'bg-available-soft', tone: 'text-available-tone', icon: CircleCheck },
  faltante: { box: 'bg-playing-soft', tone: 'text-playing-tone', icon: TriangleAlert },
  sobrante: { box: 'bg-warning-soft', tone: 'text-warning-tone', icon: CircleAlert },
} as const;
