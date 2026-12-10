import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import BotonSalir from "@/components/BotonSalir";
import Planta from "@/components/Planta";
import { obtenerPerfil } from "@/lib/perfil";
import { ETAPA_MAXIMA, nombreEtapa, progresoXP } from "@/lib/progreso";

export const metadata: Metadata = { title: "Mi planta · Tareas Orgánicas 🌱" };

export default function MiPlanta() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pt-4 pb-10">
      <header className="flex items-center justify-between">
        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          Tareas Orgánicas 🌱
        </span>
        <BotonSalir />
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
  const perfil = await obtenerPerfil();
  if (!perfil.nombre_planta) redirect("/bienvenida");

  const xp = progresoXP(perfil.xp_total, perfil.etapa);
  const salud = Math.max(0, Math.min(100, perfil.salud));
  const colorSalud = salud < 30 ? "bg-amber-700" : salud < 60 ? "bg-yellow-400" : "bg-green-500";

  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
        {perfil.nombre_planta}
      </h1>
      <p className="mt-1 text-sm font-medium opacity-70">
        {nombreEtapa(perfil.etapa)} · Etapa {perfil.etapa} de {ETAPA_MAXIMA}
      </p>

      <Planta
        etapa={perfil.etapa - 1}
        salud={salud}
        className="my-2 h-auto w-full max-w-[17rem]"
      />

      <section className="w-full space-y-4 rounded-3xl bg-white/70 p-5 text-left shadow-sm dark:bg-emerald-950/60">
        <Barra
          titulo="✨ Experiencia"
          detalle={xp.esMaxima ? "¡Etapa máxima!" : `${xp.actual} / ${xp.necesaria} XP`}
          fraccion={xp.fraccion}
          color="bg-emerald-500"
          descripcion={
            xp.esMaxima
              ? "Tu planta llegó a su etapa máxima."
              : `Faltan ${xp.necesaria - xp.actual} XP para ${nombreEtapa(perfil.etapa + 1).toLowerCase()}.`
          }
        />
        <Barra
          titulo="💧 Salud"
          detalle={`${salud} / 100`}
          fraccion={salud / 100}
          color={colorSalud}
        />
        <div className="flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3 dark:bg-amber-950/40">
          <span className="text-sm font-medium">🪙 Coins</span>
          <span className="text-lg font-bold text-amber-700 dark:text-amber-300">{perfil.coins}</span>
        </div>
      </section>
    </div>
  );
}

function Barra({
  titulo,
  detalle,
  fraccion,
  color,
  descripcion,
}: {
  titulo: string;
  detalle: string;
  fraccion: number;
  color: string;
  descripcion?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, fraccion)) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium">{titulo}</span>
        <span className="text-sm font-semibold tabular-nums opacity-80">{detalle}</span>
      </div>
      <div
        role="progressbar"
        aria-label={titulo}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-3 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-900"
      >
        <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: `${pct}%` }} />
      </div>
      {descripcion && <p className="mt-1.5 text-xs opacity-60">{descripcion}</p>}
    </div>
  );
}
