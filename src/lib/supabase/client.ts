import { createBrowserClient } from "@supabase/ssr";
import { configSupabase } from "@/lib/supabase/config";

/** Cliente de Supabase para componentes del navegador. */
export function crearClienteNavegador() {
  const config = configSupabase();
  if (!config.ok) throw new Error(config.error);
  return createBrowserClient(config.url, config.key);
}
