import { ETAPAS } from "@/lib/etapas";

/**
 * XP acumulada para llegar a cada etapa (1 a 10).
 * Cada etapa cuesta más que la anterior: crecer hasta florecer toma semanas.
 * Debe coincidir con los umbrales de la función completar_tarea en Supabase.
 */
export const UMBRALES_XP = [0, 30, 80, 160, 280, 450, 700, 1050, 1500, 2100] as const;

export const ETAPA_MAXIMA = UMBRALES_XP.length;

export interface ProgresoXP {
  /** XP ganada dentro de la etapa actual. */
  actual: number;
  /** XP que pide la etapa actual para pasar a la siguiente (0 si ya es la última). */
  necesaria: number;
  /** De 0 a 1. */
  fraccion: number;
  esMaxima: boolean;
}

/** Progreso de XP hacia la siguiente etapa. `etapa` va de 1 a 10. */
export function progresoXP(xpTotal: number, etapa: number): ProgresoXP {
  const e = Math.max(1, Math.min(ETAPA_MAXIMA, etapa));
  if (e === ETAPA_MAXIMA) {
    return { actual: 0, necesaria: 0, fraccion: 1, esMaxima: true };
  }
  const desde = UMBRALES_XP[e - 1];
  const hasta = UMBRALES_XP[e];
  const necesaria = hasta - desde;
  const actual = Math.max(0, Math.min(necesaria, xpTotal - desde));
  return { actual, necesaria, fraccion: actual / necesaria, esMaxima: false };
}

/** Nombre de la etapa (1 a 10). */
export function nombreEtapa(etapa: number): string {
  return ETAPAS[Math.max(1, Math.min(ETAPA_MAXIMA, etapa)) - 1];
}

/** Cada 7 días de racha dan +10% de XP. */
export const DIAS_POR_BONUS = 7;
export const BONUS_POR_TRAMO = 10;

/** Porcentaje extra de XP para una racha dada. */
export function bonusRacha(racha: number): number {
  return Math.floor(racha / DIAS_POR_BONUS) * BONUS_POR_TRAMO;
}

/** Racha que tendrás al completar algo hoy (igual que en Supabase). */
export function rachaAlCompletar(
  racha: number,
  ultimaActividad: string | null,
  hoy: string,
  ayer: string,
): number {
  if (ultimaActividad === hoy) return Math.max(racha, 1);
  if (ultimaActividad === ayer) return racha + 1;
  return 1;
}

/** XP con el bonus de racha aplicado (mismo redondeo que Supabase). */
export function xpConBonus(xpBase: number, bonusPct: number): number {
  return Math.round((xpBase * (100 + bonusPct)) / 100);
}
