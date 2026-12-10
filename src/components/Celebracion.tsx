"use client";

import { useEffect, type CSSProperties } from "react";

const COLORES = ["#f472b6", "#facc15", "#4ade80", "#60a5fa", "#fb923c", "#c084fc"];

// Posiciones fijas (no aleatorias) para que servidor y navegador coincidan.
const CONFETI = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 37) % 100,
  retraso: ((i * 13) % 20) / 10,
  duracion: 2.4 + ((i * 7) % 10) / 10,
  giro: ((i * 53) % 360) - 180,
  ancho: 6 + (i % 3) * 3,
  color: COLORES[i % COLORES.length],
  redondo: i % 4 === 0,
}));

export interface DatosCelebracion {
  titulo: string;
  xp: number;
  coins: number;
}

/** Celebración a pantalla completa al cumplir una meta. */
export default function Celebracion({
  datos,
  onCerrar,
}: {
  datos: DatosCelebracion;
  onCerrar: () => void;
}) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onCerrar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebracion-titulo"
      onClick={onCerrar}
      className="celebracion-fondo fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-emerald-950/70 px-6 backdrop-blur-sm"
    >
      <div aria-hidden="true">
        {CONFETI.map((c, i) => (
          <span
            key={i}
            className="confeti absolute -top-4 block"
            style={
              {
                left: `${c.x}%`,
                width: c.ancho,
                height: c.redondo ? c.ancho : c.ancho * 1.8,
                background: c.color,
                borderRadius: c.redondo ? "9999px" : "2px",
                animationDelay: `${c.retraso}s`,
                animationDuration: `${c.duracion}s`,
                "--giro": `${c.giro}deg`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="celebracion-tarjeta relative w-full max-w-xs rounded-[2rem] bg-white p-7 text-center text-emerald-950 shadow-2xl dark:bg-emerald-900 dark:text-emerald-50"
      >
        <div className="celebracion-trofeo text-7xl" aria-hidden="true">
          🏆
        </div>
        <h2 id="celebracion-titulo" className="mt-3 text-2xl font-extrabold tracking-tight">
          ¡Meta cumplida!
        </h2>
        <p className="mt-2 text-base font-medium opacity-80">{datos.titulo}</p>
        <div className="mt-5 flex justify-center gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-base font-bold text-emerald-800 dark:bg-emerald-700 dark:text-white">
            +{datos.xp} XP
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-base font-bold text-amber-800 dark:bg-amber-700 dark:text-white">
            +{datos.coins} 🪙
          </span>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onCerrar}
          className="mt-6 w-full rounded-full bg-emerald-600 px-6 py-3 text-base font-semibold text-white transition active:scale-95"
        >
          ¡Genial! 🌱
        </button>
      </div>
    </div>
  );
}
