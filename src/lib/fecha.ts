export const ZONA_HORARIA = "America/Santiago";

/** Fecha de hoy en Chile, como "AAAA-MM-DD" (igual que una columna date de Postgres). */
export function hoyEnSantiago(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

/** Día anterior a una fecha "AAAA-MM-DD". */
export function diaAnterior(fecha: string): string {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
