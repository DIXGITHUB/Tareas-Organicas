"use client";

import { useEffect, useState } from "react";
import type { PostgrestError } from "@supabase/supabase-js";
import Estadisticas from "@/components/Estadisticas";
import FormularioTarea from "@/components/FormularioTarea";
import Planta from "@/components/Planta";
import TarjetaTarea from "@/components/TarjetaTarea";
import { DIFICULTADES, type Dificultad } from "@/lib/dificultad";
import { hoyEnSantiago } from "@/lib/fecha";
import type { Perfil, Tarea, TipoTarea } from "@/lib/perfil";
import { ETAPA_MAXIMA, UMBRALES_XP, nombreEtapa } from "@/lib/progreso";
import { crearClienteNavegador } from "@/lib/supabase/client";

const COLUMNAS = "id, titulo, tipo, dificultad, ultima_completada, creada_en";

const SECCIONES: { tipo: TipoTarea; titulo: string; vacio: string }[] = [
  {
    tipo: "habito",
    titulo: "🔁 Hábitos diarios",
    vacio: "Agrega un hábito que quieras repetir cada día.",
  },
  {
    tipo: "tarea",
    titulo: "✅ Tareas de hoy",
    vacio: "Agrega algo que tengas que hacer hoy.",
  },
];

function etapaPorXP(xp: number): number {
  return UMBRALES_XP.filter((u) => xp >= u).length;
}

function mensajeError(error: PostgrestError | Error): string {
  const m = error.message ?? "";
  if ("code" in error && error.code === "PGRST202") {
    return "Falta correr el SQL 003_completar_tareas.sql en Supabase.";
  }
  if (m.includes("Ya la completaste hoy")) return "Ya la completaste hoy.";
  return "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.";
}

export default function Jardin({
  perfilInicial,
  tareasIniciales,
  hoyInicial,
}: {
  perfilInicial: Perfil;
  tareasIniciales: Tarea[];
  hoyInicial: string;
}) {
  const [perfil, setPerfil] = useState(perfilInicial);
  const [tareas, setTareas] = useState(tareasIniciales);
  const [hoy, setHoy] = useState(hoyInicial);
  const [formulario, setFormulario] = useState<TipoTarea | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Los hábitos y tareas se reinician a medianoche (hora de Chile),
  // aunque la app quede abierta.
  useEffect(() => {
    const actualizar = () => setHoy(hoyEnSantiago());
    const id = window.setInterval(actualizar, 60_000);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, []);

  const hechaHoy = (t: Tarea) => t.ultima_completada === hoy;

  async function completar(tarea: Tarea) {
    if (hechaHoy(tarea)) return;
    setError(null);
    const d = DIFICULTADES[tarea.dificultad];
    const antesPerfil = perfil;
    const antesTareas = tareas;

    // Respuesta inmediata; luego se reemplaza por lo que diga Supabase.
    const xp = perfil.xp_total + d.xp;
    setTareas((ts) => ts.map((t) => (t.id === tarea.id ? { ...t, ultima_completada: hoy } : t)));
    setPerfil((p) => ({
      ...p,
      xp_total: xp,
      coins: p.coins + d.coins,
      salud: Math.min(100, p.salud + 10),
      etapa: Math.max(p.etapa, etapaPorXP(xp)),
    }));

    const { data, error } = await crearClienteNavegador().rpc("completar_tarea", {
      p_tarea_id: tarea.id,
    });

    if (error) {
      setPerfil(antesPerfil);
      setTareas(antesTareas);
      setError(mensajeError(error));
      return;
    }

    const r = data as {
      hoy: string;
      xp_total: number;
      etapa: number;
      salud: number;
      coins: number;
      racha_dias: number;
      ultima_actividad: string;
    };
    setPerfil((p) => ({
      ...p,
      xp_total: r.xp_total,
      etapa: r.etapa,
      salud: r.salud,
      coins: r.coins,
      racha_dias: r.racha_dias,
      ultima_actividad: r.ultima_actividad,
    }));
    setTareas((ts) => ts.map((t) => (t.id === tarea.id ? { ...t, ultima_completada: r.hoy } : t)));
  }

  async function crear(datos: { titulo: string; tipo: TipoTarea; dificultad: Dificultad }) {
    setError(null);
    const { data, error } = await crearClienteNavegador()
      .from("tareas")
      .insert(datos)
      .select(COLUMNAS)
      .single();
    if (error || !data) {
      setError(mensajeError(error ?? new Error("sin datos")));
      return false;
    }
    setTareas((ts) => [...ts, data as Tarea]);
    setFormulario(null);
    return true;
  }

  async function eliminar(tarea: Tarea) {
    if (!window.confirm(`¿Eliminar "${tarea.titulo}"?`)) return;
    setError(null);
    const antes = tareas;
    setTareas((ts) => ts.filter((t) => t.id !== tarea.id));
    const { error } = await crearClienteNavegador().from("tareas").delete().eq("id", tarea.id);
    if (error) {
      setTareas(antes);
      setError(mensajeError(error));
    }
  }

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
        salud={perfil.salud}
        className="my-2 h-auto w-full max-w-[17rem]"
      />

      <Estadisticas perfil={perfil} />

      {error && (
        <p
          role="alert"
          className="mt-4 w-full rounded-2xl bg-red-100 px-4 py-3 text-left text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </p>
      )}

      {formulario && (
        <div className="mt-6 w-full">
          <FormularioTarea
            key={formulario}
            tipoInicial={formulario}
            onCrear={crear}
            onCancelar={() => setFormulario(null)}
          />
        </div>
      )}

      {SECCIONES.map((s) => {
        const lista = tareas.filter((t) => t.tipo === s.tipo);
        const hechas = lista.filter(hechaHoy).length;
        return (
          <section key={s.tipo} className="mt-8 w-full text-left">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                {s.titulo}
                {lista.length > 0 && (
                  <span className="ml-2 text-sm font-medium tabular-nums opacity-60">
                    {hechas}/{lista.length}
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={() => setFormulario(s.tipo)}
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition active:scale-95"
              >
                + Agregar
              </button>
            </div>
            {lista.length === 0 ? (
              <p className="rounded-2xl border-2 border-dashed border-emerald-700/20 px-4 py-5 text-center text-sm opacity-70">
                {s.vacio}
              </p>
            ) : (
              <ul className="space-y-3">
                {lista.map((t) => (
                  <TarjetaTarea
                    key={t.id}
                    tarea={t}
                    hecha={hechaHoy(t)}
                    onCompletar={() => completar(t)}
                    onEliminar={() => eliminar(t)}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <p className="mt-8 text-xs opacity-50">Los hábitos y tareas se reinician cada día a medianoche (hora de Chile).</p>
    </div>
  );
}
