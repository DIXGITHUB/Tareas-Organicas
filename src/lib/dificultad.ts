export const DIFICULTADES = {
  mega_facil: {
    nombre: "Mega fácil",
    xp: 5,
    coins: 1,
    // Clases literales para que Tailwind las detecte.
    tarjeta: "border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/50",
    franja: "bg-sky-400",
    chip: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
    check: "border-sky-400 bg-sky-500",
  },
  facil: {
    nombre: "Fácil",
    xp: 10,
    coins: 2,
    tarjeta: "border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950/50",
    franja: "bg-green-500",
    chip: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
    check: "border-green-500 bg-green-500",
  },
  normal: {
    nombre: "Normal",
    xp: 20,
    coins: 4,
    tarjeta: "border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-950/50",
    franja: "bg-yellow-400",
    chip: "bg-yellow-100 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-100",
    check: "border-yellow-500 bg-yellow-500",
  },
  dificil: {
    nombre: "Difícil",
    xp: 35,
    coins: 7,
    tarjeta: "border-orange-300 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/50",
    franja: "bg-orange-500",
    chip: "bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100",
    check: "border-orange-500 bg-orange-500",
  },
  muy_dificil: {
    nombre: "Muy difícil",
    xp: 50,
    coins: 10,
    tarjeta: "border-rose-300 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/50",
    franja: "bg-rose-500",
    chip: "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100",
    check: "border-rose-500 bg-rose-500",
  },
} as const;

export type Dificultad = keyof typeof DIFICULTADES;

export const ORDEN_DIFICULTADES = Object.keys(DIFICULTADES) as Dificultad[];

/** Las metas de largo plazo dan el triple de XP y coins. */
export const MULTIPLICADOR_META = 3;

/** XP y coins base de una tarea según su tipo y dificultad (sin bonus de racha). */
export function recompensaBase(dificultad: Dificultad, tipo: string): { xp: number; coins: number } {
  const d = DIFICULTADES[dificultad] ?? DIFICULTADES.normal;
  const mult = tipo === "meta" ? MULTIPLICADOR_META : 1;
  return { xp: d.xp * mult, coins: d.coins * mult };
}
