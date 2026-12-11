"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FALTAN_VARIABLES, crearClienteNavegador } from "@/lib/supabase/client";
import { ui } from "@/lib/ui";

/**
 * Crea una sesión anónima en Supabase: sin correo ni contraseña.
 * La planta queda guardada en Supabase y ligada a este navegador.
 */
export default function BotonEmpezar() {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function empezar() {
    setError(null);
    setCargando(true);
    let supabase;
    try {
      supabase = crearClienteNavegador();
    } catch {
      setCargando(false);
      setError(FALTAN_VARIABLES);
      return;
    }
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      setCargando(false);
      setError(
        error.message.toLowerCase().includes("anonymous")
          ? "Falta activar los inicios anónimos en Supabase (Authentication → Sign In / Providers)."
          : "No se pudo crear tu planta. Revisa tu conexión e inténtalo de nuevo.",
      );
      return;
    }
    router.replace("/bienvenida");
    router.refresh();
  }

  return (
    <div className="w-full space-y-3">
      <button type="button" onClick={empezar} disabled={cargando} className={ui.botonPrincipal}>
        {cargando ? "Plantando tu semilla…" : "Empezar 🌱"}
      </button>
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      <p className="text-xs opacity-60">Sin cuentas ni contraseñas. Tu planta se guarda en este navegador.</p>
    </div>
  );
}
