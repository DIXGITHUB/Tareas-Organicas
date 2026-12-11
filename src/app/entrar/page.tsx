import type { Metadata } from "next";
import { Suspense } from "react";
import FormularioAuth from "@/components/FormularioAuth";
import PantallaCentrada from "@/components/PantallaCentrada";

export const metadata: Metadata = { title: "Entrar · Tareas Orgánicas 🌱" };

export default function Entrar() {
  return (
    <PantallaCentrada titulo="Entrar" subtitulo="Tu planta te estaba esperando.">
      <Suspense>
        <FormularioAuth modo="entrar" />
      </Suspense>
    </PantallaCentrada>
  );
}
