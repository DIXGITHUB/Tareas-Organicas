import Link from "next/link";
import AvisoConfig from "@/components/AvisoConfig";
import Planta from "@/components/Planta";
import { ui } from "@/lib/ui";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <AvisoConfig />
      <h1 className="text-4xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
        Tareas Orgánicas 🌱
      </h1>
      <p className="mt-3 max-w-xs text-lg leading-relaxed text-emerald-900/80 dark:text-emerald-100/80">
        Cumple tus tareas y hábitos, y mira crecer tu planta.
      </p>
      <Planta etapa={8} salud={100} className="my-6 h-auto w-full max-w-[16rem]" />
      <div className="w-full space-y-3">
        <Link href="/registro" className={`${ui.botonPrincipal} block`}>
          Crear cuenta
        </Link>
        <Link href="/entrar" className={`${ui.botonSecundario} block`}>
          Ya tengo cuenta
        </Link>
      </div>
      <p className="mt-4 text-xs opacity-60">Con tu cuenta, tu planta te sigue en cualquier celular.</p>
    </main>
  );
}
