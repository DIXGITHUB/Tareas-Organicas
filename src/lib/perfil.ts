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

export type TipoTarea = "habito" | "tarea";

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

/** Perfil y hábitos/tareas diarias del usuario conectado. */
export async function obtenerJardin(): Promise<{ perfil: Perfil; tareas: Tarea[] }> {
  const { supabase, userId } = await sesion();
  const [perfil, tareas] = await Promise.all([
    leerPerfil(supabase, userId),
    supabase
      .from("tareas")
      .select("id, titulo, tipo, dificultad, ultima_completada, creada_en")
      .in("tipo", ["habito", "tarea"])
      .order("creada_en", { ascending: true }),
  ]);
  if (tareas.error) throw new Error(`No se pudieron cargar tus tareas: ${tareas.error.message}`);
  return { perfil, tareas: tareas.data as Tarea[] };
}
