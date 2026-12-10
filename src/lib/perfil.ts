import "server-only";
import { redirect } from "next/navigation";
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

/**
 * Devuelve el perfil del usuario conectado.
 * Si no hay sesión, manda a /entrar.
 */
export async function obtenerPerfil(): Promise<Perfil> {
  const supabase = await crearClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) redirect("/entrar");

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
