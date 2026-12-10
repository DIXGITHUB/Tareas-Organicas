import Link from "next/link";
import type { ReactNode } from "react";

/** Marco común de las pantallas de entrar, registrarse y nombrar la planta. */
export default function PantallaAuth({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <Link href="/" className="mb-6 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
        Tareas Orgánicas 🌱
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
        {titulo}
      </h1>
      {subtitulo && <p className="mt-2 mb-6 text-base opacity-80">{subtitulo}</p>}
      {!subtitulo && <div className="mb-6" />}
      {children}
    </main>
  );
}
