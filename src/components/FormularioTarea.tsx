"use client";

import { useState, type FormEvent } from "react";
import { DIFICULTADES, ORDEN_DIFICULTADES, recompensaBase, type Dificultad } from "@/lib/dificultad";
import type { TipoTarea } from "@/lib/perfil";
import { ui } from "@/lib/ui";

export default function FormularioTarea({
  tipoInicial,
  onCrear,
  onCancelar,
}: {
  tipoInicial: TipoTarea;
  onCrear: (datos: { titulo: string; tipo: TipoTarea; dificultad: Dificultad }) => Promise<boolean>;
  onCancelar: () => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState<TipoTarea>(tipoInicial);
  const [dificultad, setDificultad] = useState<Dificultad>("normal");
  const [guardando, setGuardando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const limpio = titulo.trim();
    if (!limpio) return;
    setGuardando(true);
    const ok = await onCrear({ titulo: limpio, tipo, dificultad });
    setGuardando(false);
    if (ok) setTitulo("");
  }

  return (
    <form
      onSubmit={enviar}
      className="w-full space-y-4 rounded-3xl bg-white/80 p-4 text-left shadow-sm dark:bg-emerald-950/70"
    >
      <div className="grid grid-cols-3 gap-1 rounded-full bg-emerald-100 p-1 dark:bg-emerald-900">
        {(
          [
            ["habito", "🔁 Hábito"],
            ["tarea", "✅ Tarea"],
            ["meta", "🏆 Meta"],
          ] as const
        ).map(([valor, texto]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setTipo(valor)}
            aria-pressed={tipo === valor}
            className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
              tipo === valor
                ? "bg-white text-emerald-800 shadow-sm dark:bg-emerald-700 dark:text-white"
                : "text-emerald-800/70 dark:text-emerald-100/70"
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="titulo-tarea" className={ui.etiqueta}>
          {
            {
              habito: "¿Qué hábito quieres cultivar cada día?",
              tarea: "¿Qué tienes que hacer hoy?",
              meta: "¿Qué meta quieres lograr?",
            }[tipo]
          }
        </label>
        <input
          id="titulo-tarea"
          type="text"
          required
          autoFocus
          maxLength={200}
          autoComplete="off"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className={ui.campo}
          placeholder={
            {
              habito: "Ej.: Tomar 2 litros de agua",
              tarea: "Ej.: Pagar la cuenta de la luz",
              meta: "Ej.: Correr 10 km",
            }[tipo]
          }
        />
      </div>

      <fieldset>
        <legend className={ui.etiqueta}>Dificultad</legend>
        {tipo === "meta" && (
          <p className="-mt-0.5 mb-2 text-xs opacity-70">
            Las metas se cumplen una sola vez y dan el triple de XP y coins. 🏆
          </p>
        )}
        <div className="grid grid-cols-1 gap-2">
          {ORDEN_DIFICULTADES.map((clave) => {
            const d = DIFICULTADES[clave];
            const r = recompensaBase(clave, tipo);
            const elegida = dificultad === clave;
            return (
              <button
                key={clave}
                type="button"
                onClick={() => setDificultad(clave)}
                aria-pressed={elegida}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-sm transition ${d.tarjeta} ${
                  elegida ? "ring-2 ring-emerald-600 ring-offset-2 ring-offset-white dark:ring-offset-emerald-950" : "opacity-75"
                }`}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <span className={`size-3 rounded-full ${d.franja}`} aria-hidden="true" />
                  {d.nombre}
                </span>
                <span className="font-medium tabular-nums opacity-80">
                  +{r.xp} XP · +{r.coins} 🪙
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <button type="button" onClick={onCancelar} className={`${ui.botonSecundario} flex-1`}>
          Cancelar
        </button>
        <button type="submit" disabled={guardando || !titulo.trim()} className={`${ui.botonPrincipal} flex-1`}>
          {guardando ? "Guardando…" : "Agregar"}
        </button>
      </div>
    </form>
  );
}
