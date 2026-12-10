export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-6 text-7xl" aria-hidden="true">
        🌱
      </div>
      <h1 className="text-4xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
        Tareas Orgánicas 🌱
      </h1>
      <p className="mt-4 max-w-xs text-lg leading-relaxed text-emerald-900/80 dark:text-emerald-100/80">
        Cumple tus tareas y hábitos, y mira crecer tu planta.
      </p>
    </main>
  );
}
