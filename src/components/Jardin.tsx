"use client";

import { useCallback, useEffect, useState } from "react";
import type { PostgrestError } from "@supabase/supabase-js";
import Celebracion, { type DatosCelebracion } from "@/components/Celebracion";
import Estadisticas from "@/components/Estadisticas";
import FormularioTarea from "@/components/FormularioTarea";
import NombrePlanta from "@/components/NombrePlanta";
import Planta from "@/components/Planta";
import TarjetaTarea from "@/components/TarjetaTarea";
import { recompensaBase, type Dificultad } from "@/lib/dificultad";
import { diaAnterior, hoyEnSantiago } from "@/lib/fecha";
import type { AvisoSalud, Perfil, Tarea, TipoTarea } from "@/lib/perfil";
import {
  ETAPA_MAXIMA,
  UMBRALES_XP,
  bonusRacha,
  nombreEtapa,
  rachaAlCompletar,
  xpConBonus,
} from "@/lib/progreso";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { equipoDePerfil } from "@/lib/tienda";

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
  {
    tipo: "meta",
    titulo: "🏆 Metas",
    vacio: "Agrega una meta de largo plazo. Al cumplirla ganas el triple.",
  },
];

function etapaPorXP(xp: number): number {
  return UMBRALES_XP.filter((u) => xp >= u).length;
}

function mensajeError(error: PostgrestError | Error): string {
  const m = error.message ?? "";
  if ("code" in error && error.code === "PGRST202") {
    return "Falta correr el último SQL de supabase/migraciones en Supabase.";
  }
  if (m.includes("Ya la completaste hoy")) return "Ya la completaste hoy.";
  if (m.includes("Ya cumpliste esta meta")) return "Ya cumpliste esta meta.";
  return "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.";
}

interface RespuestaCompletar {
  tipo: TipoTarea;
  xp_ganada: number;
  coins_ganadas: number;
  hoy: string;
  xp_total: number;
  etapa: number;
  salud: number;
  coins: number;
  racha_dias: number;
  ultima_actividad: string;
}

export default function Jardin({
  perfilInicial,
  tareasIniciales,
  hoyInicial,
  aviso: avisoInicial,
}: {
  perfilInicial: Perfil;
  tareasIniciales: Tarea[];
  hoyInicial: string;
  aviso: AvisoSalud | null;
}) {
  const [perfil, setPerfil] = useState(perfilInicial);
  const [tareas, setTareas] = useState(tareasIniciales);
  const [hoy, setHoy] = useState(hoyInicial);
  const [formulario, setFormulario] = useState<TipoTarea | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [celebracion, setCelebracion] = useState<DatosCelebracion | null>(null);
  const cerrarCelebracion = useCallback(() => setCelebracion(null), []);
  const [aviso, setAviso] = useState(avisoInicial);

  // Bonus que tendrá lo próximo que completes hoy.
  const rachaHoy = rachaAlCompletar(perfil.racha_dias, perfil.ultima_actividad, hoy, diaAnterior(hoy));
  const bonusHoy = bonusRacha(rachaHoy);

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

  /** Las metas quedan cumplidas para siempre; hábitos y tareas, solo por hoy. */
  const hecha = (t: Tarea) =>
    t.tipo === "meta" ? t.ultima_completada !== null : t.ultima_completada === hoy;

  async function completar(tarea: Tarea) {
    if (hecha(tarea)) return;
    setError(null);
    const r = recompensaBase(tarea.dificultad, tarea.tipo);
    const antesPerfil = perfil;
    const antesTareas = tareas;

    // Respuesta inmediata; luego se reemplaza por lo que diga Supabase.
    const xpGanada = xpConBonus(r.xp, bonusHoy);
    const xp = perfil.xp_total + xpGanada;
    setTareas((ts) => ts.map((t) => (t.id === tarea.id ? { ...t, ultima_completada: hoy } : t)));
    setPerfil((p) => ({
      ...p,
      xp_total: xp,
      coins: p.coins + r.coins,
      salud: Math.min(100, p.salud + 10),
      etapa: Math.max(p.etapa, etapaPorXP(xp)),
      racha_dias: rachaHoy,
      ultima_actividad: hoy,
    }));
    if (tarea.tipo === "meta") {
      setCelebracion({ titulo: tarea.titulo, xp: xpGanada, coins: r.coins });
    }

    const { data, error } = await crearClienteNavegador().rpc("completar_tarea", {
      p_tarea_id: tarea.id,
    });

    if (error) {
      setPerfil(antesPerfil);
      setTareas(antesTareas);
      setCelebracion(null);
      setError(mensajeError(error));
      return;
    }

    const res = data as RespuestaCompletar;
    setPerfil((p) => ({
      ...p,
      xp_total: res.xp_total,
      etapa: res.etapa,
      salud: res.salud,
      coins: res.coins,
      racha_dias: res.racha_dias,
      ultima_actividad: res.ultima_actividad,
    }));
    setTareas((ts) => ts.map((t) => (t.id === tarea.id ? { ...t, ultima_completada: res.hoy } : t)));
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

  const tarjeta = (t: Tarea) => (
    <TarjetaTarea
      key={t.id}
      tarea={t}
      hecha={hecha(t)}
      xpAlCompletar={xpConBonus(recompensaBase(t.dificultad, t.tipo).xp, bonusHoy)}
      onCompletar={() => completar(t)}
      onEliminar={() => eliminar(t)}
    />
  );

  return (
    <div className="flex flex-col items-center text-center">
      <NombrePlanta
        userId={perfil.id}
        nombre={perfil.nombre_planta ?? ""}
        onCambio={(nuevo) => setPerfil((p) => ({ ...p, nombre_planta: nuevo }))}
      />
      <p className="mt-1 text-sm font-medium opacity-70">
        {nombreEtapa(perfil.etapa)} · Etapa {perfil.etapa} de {ETAPA_MAXIMA}
      </p>

      <Planta
        etapa={perfil.etapa - 1}
        salud={perfil.salud}
        equipo={equipoDePerfil(perfil)}
        className="my-2 h-auto w-full max-w-[17rem]"
      />

      <Estadisticas
        perfil={perfil}
        rachaHoy={rachaHoy}
        completadoHoy={perfil.ultima_actividad === hoy}
      />

      {aviso && (
        <div
          role="status"
          className="mt-4 flex w-full items-start gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-left text-sm text-amber-950 dark:bg-amber-950/60 dark:text-amber-100"
        >
          <span className="text-xl" aria-hidden="true">
            {aviso.retrocesos > 0 ? "🥀" : "😢"}
          </span>
          <p className="flex-1">
            {aviso.dias_perdidos === 1
              ? "Ayer no completaste nada"
              : `Pasaste ${aviso.dias_perdidos} días sin completar nada`}
            : {perfil.nombre_planta} perdió {aviso.salud_perdida} de salud
            {aviso.retrocesos > 0 &&
              ` y retrocedió ${aviso.retrocesos === 1 ? "una etapa" : `${aviso.retrocesos} etapas`}`}
            . Tu racha volvió a 0. ¡Completa algo hoy para que se recupere! 💧
          </p>
          <button
            type="button"
            onClick={() => setAviso(null)}
            aria-label="Cerrar aviso"
            className="-mt-1 -mr-2 rounded-full px-2 py-1 text-lg leading-none opacity-60 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}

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
        const todas = tareas.filter((t) => t.tipo === s.tipo);
        const esMetas = s.tipo === "meta";
        // Las metas cumplidas pasan a "Logradas" (las de hoy se quedan para verlas).
        const logradas = esMetas
          ? todas.filter((t) => t.ultima_completada !== null && t.ultima_completada !== hoy)
          : [];
        const lista = todas.filter((t) => !logradas.includes(t));
        const hechas = lista.filter(hecha).length;
        return (
          <section key={s.tipo} className="mt-8 w-full text-left">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                {s.titulo}
                {lista.length > 0 && !esMetas && (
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
                {logradas.length > 0 ? "¡Cumpliste todas tus metas! Agrega una nueva." : s.vacio}
              </p>
            ) : (
              <ul className="space-y-3">{lista.map(tarjeta)}</ul>
            )}
            {logradas.length > 0 && (
              <details className="mt-3 rounded-2xl bg-amber-50/70 px-4 py-3 dark:bg-amber-950/30">
                <summary className="cursor-pointer text-sm font-semibold">
                  🏅 Metas logradas ({logradas.length})
                </summary>
                <ul className="mt-3 space-y-3">{logradas.map(tarjeta)}</ul>
              </details>
            )}
          </section>
        );
      })}

      <p className="mt-8 text-xs opacity-50">
        Los hábitos y tareas se reinician cada día a medianoche (hora de Chile). Las metas se
        cumplen una sola vez.
      </p>

      {celebracion && <Celebracion datos={celebracion} onCerrar={cerrarCelebracion} />}
    </div>
  );
}
