import ProbadorPlanta from "@/components/ProbadorPlanta";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center px-6 py-10 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
        Tareas Orgánicas 🌱
      </h1>
      <p className="mt-3 max-w-xs text-lg leading-relaxed text-emerald-900/80 dark:text-emerald-100/80">
        Cumple tus tareas y hábitos, y mira crecer tu planta.
      </p>
      <div className="mt-6 flex w-full justify-center">
        <ProbadorPlanta />
      </div>
    </main>
  );
}
