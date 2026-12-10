import "server-only";
import { redirect } from "next/navigation";
import type { Dificultad } from "@/lib/dificultad";
import { crearClienteServidor } from "@/lib/supabase/server";

export interface Perfil {
  id: string;
  nombre_planta: string | null;
  xp_total: number;
  etapa: number;
  salud: number;
  coins: number;
  racha_dias: number;
  ultima_actividad: string | null;
}

export type TipoTarea = "habito" | "tarea" | "meta";

export interface Tarea {
  id: string;
  titulo: string;
  tipo: TipoTarea;
  dificultad: Dificultad;
  ultima_completada: string | null;
  creada_en: string;
}

async function sesion() {
  const supabase = await crearClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) redirect("/entrar");
  return { supabase, userId };
}

async function leerPerfil(
  supabase: Awaited<ReturnType<typeof crearClienteServidor>>,
  userId: string,
): Promise<Perfil> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, nombre_planta, xp_total, etapa, salud, coins, racha_dias, ultima_actividad")
    .eq("id", userId)
    .single();

  if (error || !data) {
    throw new Error(`No se pudo cargar tu perfil: ${error?.message ?? "no existe"}`);
  }
  return data as Perfil;
}

/** Perfil del usuario conectado. Si no hay sesión, manda a /entrar. */
export async function obtenerPerfil(): Promise<Perfil> {
  const { supabase, userId } = await sesion();
  return leerPerfil(supabase, userId);
}

/** Lo que pasó mientras no completabas nada (lo calcula revisar_salud en Supabase). */
export interface AvisoSalud {
  dias_perdidos: number;
  salud_perdida: number;
  retrocesos: number;
}

/** Perfil, hábitos, tareas y metas del usuario conectado. */
export async function obtenerJardin(): Promise<{
  perfil: Perfil;
  tareas: Tarea[];
  aviso: AvisoSalud | null;
}> {
  const { supabase, userId } = await sesion();

  // Antes de leer el perfil, cobra la salud de los días sin actividad.
  const revision = await supabase.rpc("revisar_salud");
  const aviso =
    !revision.error && (revision.data as AvisoSalud | null)?.dias_perdidos
      ? (revision.data as AvisoSalud)
      : null;

  const [perfil, tareas] = await Promise.all([
    leerPerfil(supabase, userId),
    supabase
      .from("tareas")
      .select("id, titulo, tipo, dificultad, ultima_completada, creada_en")
      .order("creada_en", { ascending: true }),
  ]);
  if (tareas.error) throw new Error(`No se pudieron cargar tus tareas: ${tareas.error.message}`);
  return { perfil, tareas: tareas.data as Tarea[], aviso };
}
