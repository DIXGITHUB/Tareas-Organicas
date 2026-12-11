"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { ui } from "@/lib/ui";

type Modo = "entrar" | "registro";

/** Traduce los errores más comunes de Supabase Auth. */
function traducirError(mensaje: string): string {
  const m = mensaje.toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed")) return "Primero confirma tu correo con el enlace que te enviamos.";
  if (m.includes("already registered")) return "Ya existe una cuenta con ese correo. Intenta entrar.";
  if (m.includes("password should be at least")) return "La contraseña debe tener al menos 6 caracteres.";
  if (m.includes("unable to validate email") || m.includes("invalid format"))
    return "Ese correo no parece válido.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Demasiados intentos. Espera un momento y vuelve a probar.";
  if (m.includes("weak") || m.includes("pwned"))
    return "Esa contraseña es muy fácil de adivinar. Prueba con otra.";
  return "Algo salió mal. Inténtalo de nuevo.";
}

export default function FormularioAuth({ modo }: { modo: Modo }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const enlaceInvalido = useSearchParams().get("error") === "enlace";
  const [error, setError] = useState<string | null>(
    enlaceInvalido ? "El enlace no funcionó o ya venció. Intenta entrar o crea la cuenta de nuevo." : null,
  );
  const [revisaCorreo, setRevisaCorreo] = useState(false);

  const esRegistro = modo === "registro";

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    let supabase;
    try {
      supabase = crearClienteNavegador();
    } catch (e) {
      return setError(e instanceof Error ? e.message : "Falta configurar Supabase.");
    }
    setCargando(true);

    try {
      if (esRegistro) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/confirmar` },
        });
        if (error) return setError(traducirError(error.message));
        // Con confirmación de correo activa, Supabase no avisa si el correo ya existe:
        // devuelve un usuario sin identidades.
        if (data.user && data.user.identities?.length === 0) {
          return setError(traducirError("already registered"));
        }
        if (!data.session) return setRevisaCorreo(true);
        router.replace("/bienvenida");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return setError(traducirError(error.message));
        router.replace("/mi-planta");
      }
      router.refresh();
    } finally {
      setCargando(false);
    }
  }

  if (revisaCorreo) {
    return (
      <div className="w-full space-y-4">
        <p className={ui.aviso}>
          📬 Te enviamos un correo a <strong>{email}</strong>. Abre el enlace para confirmar tu
          cuenta y volverás aquí para nombrar tu planta.
        </p>
        <Link href="/entrar" className={`${ui.botonSecundario} block text-center`}>
          Ya lo confirmé, entrar
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="w-full space-y-4">
      <div>
        <label htmlFor="email" className={ui.etiqueta}>
          Correo
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={ui.campo}
          placeholder="tu@correo.com"
        />
      </div>
      <div>
        <label htmlFor="password" className={ui.etiqueta}>
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete={esRegistro ? "new-password" : "current-password"}
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={ui.campo}
          placeholder={esRegistro ? "Mínimo 6 caracteres" : "Tu contraseña"}
        />
      </div>

      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}

      <button type="submit" disabled={cargando} className={ui.botonPrincipal}>
        {cargando ? "Un momento…" : esRegistro ? "Crear cuenta" : "Entrar"}
      </button>

      <p className="pt-2 text-sm opacity-80">
        {esRegistro ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
        <Link
          href={esRegistro ? "/entrar" : "/registro"}
          className="font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-300"
        >
          {esRegistro ? "Entrar" : "Crear una"}
        </Link>
      </p>
    </form>
  );
}
