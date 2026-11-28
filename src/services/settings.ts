import type { SettingKey } from '../db/schema/enums';
import { AUDIT_THRESHOLD_CENTS } from './balance';
import {
  CLEANING_THRESHOLD_HOURS,
  type MaintenanceThresholds,
  THERMAL_PASTE_THRESHOLD_HOURS,
} from './maintenanceAlerts';

// Reglas configurables (HU-013), sin base de datos para poder usarlas desde la interfaz.

// Límite de crédito por cliente (HU-011): S/ 5.00 (decisión de VN, 28/11/2026).
export const CREDIT_LIMIT_CENTS = 500;

export type Settings = {
  creditLimitCents: number;
  auditThresholdCents: number;
  cleaningThresholdHours: number;
  thermalPasteThresholdHours: number;
};

export const DEFAULT_SETTINGS: Settings = {
  creditLimitCents: CREDIT_LIMIT_CENTS,
  auditThresholdCents: AUDIT_THRESHOLD_CENTS,
  cleaningThresholdHours: CLEANING_THRESHOLD_HOURS,
  thermalPasteThresholdHours: THERMAL_PASTE_THRESHOLD_HOURS,
};

export const SETTING_KEY_BY_FIELD: Record<keyof Settings, SettingKey> = {
  creditLimitCents: 'credit_limit_cents',
  auditThresholdCents: 'audit_threshold_cents',
  cleaningThresholdHours: 'cleaning_threshold_hours',
  thermalPasteThresholdHours: 'thermal_paste_threshold_hours',
};

// Los umbrales de mantenimiento en minutos, como usage_minutes.
export function maintenanceThresholds(settings: Settings): MaintenanceThresholds {
  return {
    limpieza: settings.cleaningThresholdHours * 60,
    pasta_termica: settings.thermalPasteThresholdHours * 60,
  };
}
