import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { configSupabase } from "@/lib/supabase/config";

/** Cliente de Supabase para componentes de servidor y route handlers. */
export async function crearClienteServidor() {
  // Primero las cookies: así Next sabe que esto es dinámico y no lo ejecuta al compilar.
  const cookieStore = await cookies();
  const config = configSupabase();
  if (!config.ok) throw new Error(config.error);

  return createServerClient(
    config.url,
    config.key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Desde un Server Component no se pueden escribir cookies;
            // el proxy ya se encarga de refrescar la sesión.
          }
        },
      },
    },
  );
}
