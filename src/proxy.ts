import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Rutas que piden haber iniciado sesión. */
const PRIVADAS = ["/mi-planta", "/bienvenida", "/tienda"];
/** Rutas que no tienen sentido si ya iniciaste sesión. */
const SOLO_INVITADOS = ["/", "/entrar", "/registro"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    // Sin esto el sitio entero daría error 500. Así al menos carga y avisa.
    console.error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL y/o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY " +
        "(en Vercel: Settings → Environment Variables, y luego Redeploy).",
    );
    return response;
  }

  const supabase = createServerClient(
    url,
    key,
    {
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
    },
  );

  // Refresca la sesión si hace falta. No poner código entre createServerClient y esto.
  let conectado = false;
  try {
    const { data } = await supabase.auth.getClaims();
    conectado = Boolean(data?.claims.sub);
  } catch (error) {
    console.error("No se pudo revisar la sesión con Supabase:", error);
  }

  const ruta = request.nextUrl.pathname;
  const destino = !conectado && PRIVADAS.some((p) => ruta.startsWith(p))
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

  return response;
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
