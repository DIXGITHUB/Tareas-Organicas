import type { Perfil } from "@/lib/perfil";
import { DIAS_POR_BONUS, bonusRacha, nombreEtapa, progresoXP } from "@/lib/progreso";

export default function Estadisticas({
  perfil,
  rachaHoy,
  completadoHoy,
}: {
  perfil: Perfil;
  /** Racha que tendrás al completar algo hoy. */
  rachaHoy: number;
  completadoHoy: boolean;
}) {
  // Días seguidos ya asegurados y cuántos faltan para el próximo tramo de 7.
  const asegurados = completadoHoy ? rachaHoy : rachaHoy - 1;
  const bonus = bonusRacha(asegurados);
  const meta = (Math.floor(asegurados / DIAS_POR_BONUS) + 1) * DIAS_POR_BONUS;
  const faltan = meta - asegurados;
  const proximoBonus = bonusRacha(meta);
  const xp = progresoXP(perfil.xp_total, perfil.etapa);
  const salud = Math.max(0, Math.min(100, perfil.salud));
  const colorSalud = salud < 30 ? "bg-amber-700" : salud < 60 ? "bg-yellow-400" : "bg-green-500";

  return (
    <section className="w-full space-y-4 rounded-3xl bg-white/70 p-5 text-left shadow-sm dark:bg-emerald-950/60">
      <Barra
        titulo="✨ Experiencia"
        detalle={xp.esMaxima ? "¡Etapa máxima!" : `${xp.actual} / ${xp.necesaria} XP`}
        fraccion={xp.fraccion}
        color="bg-emerald-500"
        descripcion={
          xp.esMaxima
            ? `Tu planta llegó a su etapa máxima · ${perfil.xp_total} XP en total.`
            : `Faltan ${xp.necesaria - xp.actual} XP para ${nombreEtapa(perfil.etapa + 1).toLowerCase()}.`
        }
      />
      <Barra titulo="💧 Salud" detalle={`${salud} / 100`} fraccion={salud / 100} color={colorSalud} />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-amber-50 px-3 py-3 dark:bg-amber-950/40">
          <span className="text-sm font-medium whitespace-nowrap">🪙 Coins</span>
          <span className="text-lg font-bold tabular-nums text-amber-700 dark:text-amber-300">
            {perfil.coins}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-orange-50 px-3 py-3 dark:bg-orange-950/40">
          <span className="text-sm font-medium whitespace-nowrap">🔥 Racha</span>
          <span className="text-lg font-bold whitespace-nowrap tabular-nums text-orange-700 dark:text-orange-300">
            {perfil.racha_dias} {perfil.racha_dias === 1 ? "día" : "días"}
          </span>
        </div>
      </div>
      <p className="-mt-1 text-xs opacity-70">
        {bonus > 0 ? (
          <>
            🔥 Bonus de racha: <strong>+{bonus}% XP</strong>.{" "}
          </>
        ) : (
          "🔥 Cada 7 días seguidos ganas +10% de XP. "
        )}
        {faltan === 1 && !completadoHoy
          ? `Hoy alcanzas +${proximoBonus}% si completas algo.`
          : `Te faltan ${faltan} ${faltan === 1 ? "día" : "días"} seguidos para +${proximoBonus}%.`}
      </p>
    </section>
  );
}

function Barra({
  titulo,
  detalle,
  fraccion,
  color,
  descripcion,
}: {
  titulo: string;
  detalle: string;
  fraccion: number;
  color: string;
  descripcion?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, fraccion)) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium">{titulo}</span>
        <span className="text-sm font-semibold tabular-nums opacity-80">{detalle}</span>
      </div>
      <div
        role="progressbar"
        aria-label={titulo}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-3 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-900"
      >
        <div
          className={`h-full rounded-full ${color} transition-[width] duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {descripcion && <p className="mt-1.5 text-xs opacity-60">{descripcion}</p>}
    </div>
  );
}
