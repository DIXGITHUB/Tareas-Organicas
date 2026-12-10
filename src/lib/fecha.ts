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
