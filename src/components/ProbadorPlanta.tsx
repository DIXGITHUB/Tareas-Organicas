"use client";

// TEMPORAL: controles para probar las etapas y la salud de la planta.
// Se quitarán cuando la planta dependa de las tareas reales.

import { useState } from "react";
import Planta from "./Planta";
import { ETAPAS } from "@/lib/etapas";

const boton =
  "rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 disabled:opacity-40";

export default function ProbadorPlanta() {
  const [etapa, setEtapa] = useState(0);
  const [salud, setSalud] = useState(100);

  return (
    <div className="flex w-full max-w-sm flex-col items-center">
      <Planta etapa={etapa} salud={salud} className="h-auto w-full max-w-[18rem]" />

      <p className="mt-2 text-base font-semibold">
        {ETAPAS[etapa]} · {etapa + 1}/{ETAPAS.length}
      </p>
      <p className="text-sm opacity-70">Salud: {salud}</p>

      <section className="mt-6 w-full rounded-2xl border-2 border-dashed border-emerald-700/30 p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide opacity-60">
          Pruebas (temporal)
        </h2>

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm">Etapa</span>
          <div className="flex gap-2">
            <button
              type="button"
              className={`${boton} bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100`}
              onClick={() => setEtapa((e) => Math.max(0, e - 1))}
              disabled={etapa === 0}
            >
              − Bajar
            </button>
            <button
              type="button"
              className={`${boton} bg-emerald-600 text-white`}
              onClick={() => setEtapa((e) => Math.min(ETAPAS.length - 1, e + 1))}
              disabled={etapa === ETAPAS.length - 1}
            >
              + Subir
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-sm">Salud</span>
          <div className="flex gap-2">
            <button
              type="button"
              className={`${boton} bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100`}
              onClick={() => setSalud((s) => Math.max(0, s - 10))}
              disabled={salud === 0}
            >
              −10
            </button>
            <button
              type="button"
              className={`${boton} bg-emerald-600 text-white`}
              onClick={() => setSalud((s) => Math.min(100, s + 10))}
              disabled={salud === 100}
            >
              +10
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { valor: 100, texto: "Sana", color: "bg-green-200 text-green-900" },
            { valor: 50, texto: "Débil", color: "bg-yellow-200 text-yellow-900" },
            { valor: 20, texto: "Marchita", color: "bg-amber-800 text-amber-50" },
          ].map((o) => (
            <button
              key={o.valor}
              type="button"
              className={`${boton} ${o.color}`}
              onClick={() => setSalud(o.valor)}
            >
              {o.texto}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
