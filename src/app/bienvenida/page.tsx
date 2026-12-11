import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import FormularioNombre from "@/components/FormularioNombre";
import PantallaCentrada from "@/components/PantallaCentrada";
import Planta from "@/components/Planta";
import { obtenerPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Ponle nombre a tu planta · Tareas Orgánicas 🌱" };

export default function Bienvenida() {
  return (
    <PantallaCentrada
      titulo="Ponle nombre a tu planta 🌱"
      subtitulo="Crecerá cada vez que cumplas tus tareas y hábitos."
    >
      <Planta etapa={0} salud={100} className="mb-4 h-auto w-40" />
      <Suspense fallback={<p className="opacity-60">Cargando…</p>}>
        <Formulario />
      </Suspense>
    </PantallaCentrada>
  );
}

async function Formulario() {
  const perfil = await obtenerPerfil();
  // Ya tiene nombre: no es su primera vez.
  if (perfil.nombre_planta) redirect("/mi-planta");
  return <FormularioNombre userId={perfil.id} />;
}
