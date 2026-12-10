"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { ui } from "@/lib/ui";

const MAXIMO = 40;

export default function FormularioNombre({ userId }: { userId: string }) {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) return setError("Escribe un nombre para tu planta.");

    setError(null);
    setCargando(true);
    const { error } = await crearClienteNavegador()
      .from("profiles")
      .update({ nombre_planta: limpio })
      .eq("id", userId);

    if (error) {
      setCargando(false);
      return setError("No se pudo guardar el nombre. Inténtalo de nuevo.");
    }
    router.replace("/mi-planta");
    router.refresh();
  }

  return (
    <form onSubmit={guardar} className="w-full space-y-4">
      <label htmlFor="nombre" className="sr-only">
        Nombre de tu planta
      </label>
      <input
        id="nombre"
        type="text"
        required
        autoFocus
        maxLength={MAXIMO}
        autoComplete="off"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className={`${ui.campo} text-center text-lg`}
        placeholder="Ej.: Ramona, Brotecito, Lechuga…"
      />
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      <button type="submit" disabled={cargando} className={ui.botonPrincipal}>
        {cargando ? "Guardando…" : "¡Listo!"}
      </button>
    </form>
  );
}
