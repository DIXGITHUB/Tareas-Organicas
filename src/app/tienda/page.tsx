import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Tienda from "@/components/Tienda";
import { obtenerTienda } from "@/lib/perfil";

export const metadata: Metadata = { title: "Tienda · Tareas Orgánicas 🌱" };

export default function PaginaTienda() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pt-4 pb-20">
      <header className="flex items-center justify-between">
        <Link
          href="/mi-planta"
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
        >
          ← Mi planta
        </Link>
        <h1 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">🛒 Tienda</h1>
      </header>
      <Suspense
        fallback={
          <div className="mt-8 flex animate-pulse flex-col items-center gap-4" aria-label="Cargando la tienda">
            <div className="aspect-[24/26] w-full max-w-[15rem] rounded-3xl bg-emerald-200/40 dark:bg-emerald-800/40" />
            <div className="h-10 w-full rounded-full bg-emerald-200/40 dark:bg-emerald-800/40" />
          </div>
        }
      >
        <Contenido />
      </Suspense>
    </main>
  );
}

async function Contenido() {
  const { perfil, articulos, comprados, error } = await obtenerTienda();
  if (!perfil.nombre_planta) redirect("/bienvenida");
  if (error) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-950/60 dark:text-amber-100">
        {error}
      </p>
    );
  }
  return <Tienda perfil={perfil} articulos={articulos} compradosIniciales={comprados} />;
}
