import type { Metadata } from "next";
import Link from "next/link";
import BotonSalir from "@/components/BotonSalir";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Jardin from "@/components/Jardin";
import { hoyEnSantiago } from "@/lib/fecha";
import { obtenerJardin } from "@/lib/perfil";

export const metadata: Metadata = { title: "Mi planta · Tareas Orgánicas 🌱" };

export default function MiPlanta() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pt-4 pb-12">
      <header className="flex items-center justify-between">
        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          Tareas Orgánicas 🌱
        </span>
        <div className="flex items-center gap-1">
          <Link
            href="/tienda"
            className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 transition active:scale-95 dark:bg-amber-900/60 dark:text-amber-100"
          >
            🛒 Tienda
          </Link>
          <BotonSalir />
        </div>
      </header>
      <Suspense fallback={<Cargando />}>
        <Panel />
      </Suspense>
    </main>
  );
}

function Cargando() {
  return (
    <div className="mt-8 flex animate-pulse flex-col items-center gap-4" aria-label="Cargando tu planta">
      <div className="h-8 w-40 rounded-full bg-emerald-200/60 dark:bg-emerald-800/60" />
      <div className="aspect-[24/26] w-full max-w-[17rem] rounded-3xl bg-emerald-200/40 dark:bg-emerald-800/40" />
      <div className="h-24 w-full rounded-3xl bg-emerald-200/40 dark:bg-emerald-800/40" />
    </div>
  );
}

async function Panel() {
  const { perfil, tareas, aviso } = await obtenerJardin();
  if (!perfil.nombre_planta) redirect("/bienvenida");
  return <Jardin
      perfilInicial={perfil}
      tareasIniciales={tareas}
      hoyInicial={hoyEnSantiago()}
      aviso={aviso}
    />;
}
