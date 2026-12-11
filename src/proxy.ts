import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { configSupabase } from "@/lib/supabase/config";

/** Rutas que piden haber iniciado sesión. */
const PRIVADAS = ["/mi-planta", "/bienvenida", "/tienda"];
/** Rutas que no tienen sentido si ya iniciaste sesión. */
const SOLO_INVITADOS = ["/", "/entrar", "/registro"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Pase lo que pase con Supabase, el proxy nunca debe tumbar el sitio.
  try {
    const config = configSupabase();
    if (!config.ok) {
      console.error(config.error);
      return response;
    }

    const supabase = createServerClient(config.url, config.key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    });

    // Refresca la sesión si hace falta.
    const { data } = await supabase.auth.getClaims();
    const conectado = Boolean(data?.claims.sub);

    const ruta = request.nextUrl.pathname;
    const destino =
      !conectado && PRIVADAS.some((p) => ruta.startsWith(p))
        ? "/entrar"
        : conectado && SOLO_INVITADOS.includes(ruta)
          ? "/mi-planta"
          : null;

    if (destino) {
      const redireccion = NextResponse.redirect(new URL(destino, request.url));
      // Conserva las cookies de sesión refrescadas.
      response.cookies.getAll().forEach((c) => redireccion.cookies.set(c));
      return redireccion;
    }
  } catch (error) {
    console.error("Error en el proxy (se deja pasar la página):", error);
  }

  return response;
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
