"use client";

import { useState, type FormEvent } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

const MAXIMO = 40;

/** Nombre de la planta con un lápiz para cambiarlo. */
export default function NombrePlanta({
  userId,
  nombre,
  onCambio,
}: {
  userId: string;
  nombre: string;
  onCambio: (nuevo: string) => void;
}) {
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState(nombre);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const limpio = valor.trim();
    if (!limpio) return setError("Escribe un nombre.");
    if (limpio === nombre) return setEditando(false);

    setError(null);
    setGuardando(true);
    const { error } = await crearClienteNavegador()
      .from("profiles")
      .update({ nombre_planta: limpio })
      .eq("id", userId);
    setGuardando(false);
    if (error) return setError("No se pudo guardar el nombre. Inténtalo de nuevo.");
    onCambio(limpio);
    setEditando(false);
  }

  if (!editando) {
    return (
      <div className="mt-4 flex items-center justify-center gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
          {nombre}
        </h1>
        <button
          type="button"
          onClick={() => {
            setValor(nombre);
            setEditando(true);
          }}
          aria-label="Cambiar el nombre de tu planta"
          className="grid size-9 place-items-center rounded-full text-lg opacity-60 transition hover:bg-emerald-100 hover:opacity-100 dark:hover:bg-emerald-900"
        >
          ✏️
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={guardar} className="mt-4 w-full space-y-2">
      <label htmlFor="nuevo-nombre" className="sr-only">
        Nuevo nombre de tu planta
      </label>
      <input
        id="nuevo-nombre"
        type="text"
        autoFocus
        maxLength={MAXIMO}
        autoComplete="off"
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setEditando(false)}
        className="w-full rounded-2xl border-2 border-emerald-300 bg-white px-4 py-2.5 text-center text-xl font-bold text-emerald-900 outline-none focus:border-emerald-500 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-50"
      />
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setEditando(false)}
          className="rounded-full px-4 py-1.5 text-sm font-semibold opacity-70 transition hover:opacity-100"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="rounded-full bg-emerald-600 px-5 py-1.5 text-sm font-semibold text-white transition active:scale-95 disabled:opacity-50"
        >
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
