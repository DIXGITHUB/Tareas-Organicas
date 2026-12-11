import { configSupabase } from "@/lib/supabase/config";

/** Si las variables de Supabase están mal en el despliegue, lo dice en pantalla. */
export default function AvisoConfig() {
  const config = configSupabase();
  if (config.ok) return null;
  return (
    <p
      role="alert"
      className="mb-6 w-full rounded-2xl bg-red-100 px-4 py-3 text-left text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
    >
      ⚠️ {config.error}
    </p>
  );
}
