"use client";

import { useState } from "react";
import { DIFICULTADES } from "@/lib/dificultad";
import type { Tarea } from "@/lib/perfil";

export default function TarjetaTarea({
  tarea,
  hecha,
  onCompletar,
  onEliminar,
}: {
  tarea: Tarea;
  hecha: boolean;
  onCompletar: () => void;
  onEliminar: () => void;
}) {
  const d = DIFICULTADES[tarea.dificultad] ?? DIFICULTADES.normal;
  // Cada vez que se completa, cambia la key y la animación "+XP" vuelve a correr.
  const [recompensa, setRecompensa] = useState(0);

  function completar() {
    if (hecha) return;
    setRecompensa((n) => n + 1);
    onCompletar();
  }

  return (
    <li
      className={`relative flex items-center gap-3 overflow-visible rounded-2xl border-2 py-3 pr-3 pl-4 transition ${d.tarjeta} ${
        hecha ? "opacity-60" : ""
      }`}
    >
      <span className={`absolute inset-y-2 left-1.5 w-1.5 rounded-full ${d.franja}`} aria-hidden="true" />

      <button
        type="button"
        onClick={completar}
        disabled={hecha}
        aria-label={hecha ? `${tarea.titulo}: hecha hoy` : `Marcar "${tarea.titulo}" como hecha`}
        className={`grid size-9 shrink-0 place-items-center rounded-full border-2 transition active:scale-90 ${
          hecha ? `${d.check} tarea-check text-white` : "border-current/30 bg-white/80 dark:bg-black/20"
        }`}
      >
        {hecha && (
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1 text-left">
        <p className={`truncate text-base font-medium ${hecha ? "line-through" : ""}`}>{tarea.titulo}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${d.chip}`}>
          {d.nombre} · +{d.xp} XP · +{d.coins} 🪙
        </span>
      </div>

      <button
        type="button"
        onClick={onEliminar}
        aria-label={`Eliminar "${tarea.titulo}"`}
        className="grid size-9 shrink-0 place-items-center rounded-full opacity-40 transition hover:bg-black/5 hover:opacity-80 dark:hover:bg-white/10"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
          <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {recompensa > 0 && (
        <span
          key={recompensa}
          className="recompensa-flota pointer-events-none absolute -top-2 left-12 rounded-full bg-emerald-600 px-3 py-1 text-sm font-bold whitespace-nowrap text-white shadow-lg"
          aria-live="polite"
        >
          +{d.xp} XP · +{d.coins} 🪙
        </span>
      )}
    </li>
  );
}
