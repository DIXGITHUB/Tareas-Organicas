/**
 * Lee y revisa las variables de Supabase. Si faltan o están mal pegadas
 * (comillas, espacios, valores cruzados), devuelve un mensaje claro en vez
 * de dejar que Supabase lance un error que tumba el sitio.
 */
export type ConfigSupabase = { ok: true; url: string; key: string } | { ok: false; error: string };

const DONDE = "En Vercel: Settings → Environment Variables, corrígela y luego Redeploy.";

export function configSupabase(): ConfigSupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url) return { ok: false, error: `Falta la variable NEXT_PUBLIC_SUPABASE_URL. ${DONDE}` };
  if (!key) {
    return { ok: false, error: `Falta la variable NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. ${DONDE}` };
  }
  if (/["'\s]/.test(url) || /["'\s]/.test(key)) {
    return {
      ok: false,
      error: `Una variable de Supabase tiene comillas o espacios de más. Pega solo el valor, sin comillas. ${DONDE}`,
    };
  }
  let valida = false;
  try {
    valida = new URL(url).protocol === "https:";
  } catch {}
  if (!valida) {
    return {
      ok: false,
      error: `NEXT_PUBLIC_SUPABASE_URL debe ser una dirección como https://xxxx.supabase.co (¿quedó la clave en su lugar?). ${DONDE}`,
    };
  }
  if (key.startsWith("http")) {
    return {
      ok: false,
      error: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY tiene una dirección web: parece que los valores quedaron cruzados. ${DONDE}`,
    };
  }
  return { ok: true, url, key };
}
