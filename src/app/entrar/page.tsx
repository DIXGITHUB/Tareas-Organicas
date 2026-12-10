import type { Metadata } from "next";
import { Suspense } from "react";
import FormularioAuth from "@/components/FormularioAuth";
import PantallaAuth from "@/components/PantallaAuth";

export const metadata: Metadata = { title: "Entrar · Tareas Orgánicas 🌱" };

export default function Entrar() {
  return (
    <PantallaAuth titulo="Entrar" subtitulo="Tu planta te estaba esperando.">
      <Suspense>
        <FormularioAuth modo="entrar" />
      </Suspense>
    </PantallaAuth>
  );
}
