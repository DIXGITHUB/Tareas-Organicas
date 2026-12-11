import { createBrowserClient } from "@supabase/ssr";

/** Cliente de Supabase para componentes del navegador. */
export function crearClienteNavegador() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error(FALTAN_VARIABLES);
  return createBrowserClient(url, key);
}

export const FALTAN_VARIABLES =
  "Faltan las variables de Supabase. En Vercel: Settings → Environment Variables, agrega NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY y vuelve a desplegar (Redeploy).";
