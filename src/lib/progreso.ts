import { ETAPAS } from "@/lib/etapas";

/**
 * XP total necesaria para llegar a cada etapa (1 a 10).
 * UMBRALES_XP[0] es la etapa 1 (semilla), UMBRALES_XP[9] la etapa 10.
 */
export const UMBRALES_XP = [0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000] as const;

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
