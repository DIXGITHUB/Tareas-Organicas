"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

export default function BotonSalir() {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);

  async function salir() {
    setSaliendo(true);
    await crearClienteNavegador().auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={salir}
      disabled={saliendo}
      className="rounded-full px-3 py-1.5 text-sm font-medium text-emerald-800/70 transition hover:bg-emerald-100 disabled:opacity-50 dark:text-emerald-100/70 dark:hover:bg-emerald-900"
    >
      {saliendo ? "Saliendo…" : "Salir"}
    </button>
  );
}
