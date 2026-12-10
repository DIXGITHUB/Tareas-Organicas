import type { Metadata } from "next";
import { Suspense } from "react";
import FormularioAuth from "@/components/FormularioAuth";
import PantallaAuth from "@/components/PantallaAuth";

export const metadata: Metadata = { title: "Crear cuenta · Tareas Orgánicas 🌱" };

export default function Registro() {
  return (
    <PantallaAuth titulo="Crear cuenta" subtitulo="Planta tu semilla y empieza a crecer.">
      <Suspense>
        <FormularioAuth modo="registro" />
      </Suspense>
    </PantallaAuth>
  );
}
