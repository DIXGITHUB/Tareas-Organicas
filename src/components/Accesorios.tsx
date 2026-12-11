"use client";

import { useId } from "react";

/* =========================================================
   Dibujos SVG de la tienda: macetas, cosméticos y compañeros.
   Las macetas usan las coordenadas absolutas de <Planta>
   (viewBox 0 -30 240 290, base de la planta en 120,208).
   ========================================================= */

const T = "planta-t";

/** Id seguro para usar en url(#...) */
function useIdSvg(prefijo: string) {
  return `${prefijo}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/* ---------- Macetas ---------- */

const CUERPO = "M72 218L168 218L157 254L83 254Z";
const BANDA = "M72 218L168 218L166 226L74 226Z";

function Tierra({ color, seca }: { color: string; seca: boolean }) {
  return (
    <>
      <ellipse className={T} cx={120} cy={208} rx={50} ry={5.5} style={{ fill: color }} />
      {seca && (
        <path d="M95 207l6 2l5 -2M128 206l5 3l6 -1" stroke="#6e5238" strokeWidth={0.8} fill="none" />
      )}
    </>
  );
}

function MacetaBarro() {
  return (
    <>
      <path d={CUERPO} fill="#c2693a" />
      <path d={BANDA} fill="#a9552c" />
      <rect x={64} y={203} width={112} height={16} rx={4} fill="#d97a45" />
    </>
  );
}

function MacetaCeramica() {
  return (
    <>
      <path d={CUERPO} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.2} strokeLinejoin="round" />
      <path d={BANDA} fill="#cbd5e1" />
      <path
        d="M79 236q7 -6 14 0t14 0t14 0t14 0t14 0t14 0"
        fill="none"
        stroke="#3b82f6"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {[95, 109, 123, 137, 151].map((x) => (
        <circle key={x} cx={x - 2} cy={246} r={2} fill="#60a5fa" />
      ))}
      <rect x={64} y={203} width={112} height={16} rx={4} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={1.2} />
      <rect x={64} y={209} width={112} height={3} fill="#3b82f6" />
    </>
  );
}

function Destello({ x, y, r, retraso }: { x: number; y: number; r: number; retraso: number }) {
  return (
    <path
      className="destello"
      style={{ animationDelay: `${retraso}s` }}
      d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
      fill="#fff"
    />
  );
}

function MacetaDorada() {
  const id = useIdSvg("oro");
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a16207" />
          <stop offset="0.3" stopColor="#facc15" />
          <stop offset="0.48" stopColor="#fef9c3" />
          <stop offset="0.65" stopColor="#facc15" />
          <stop offset="1" stopColor="#a16207" />
        </linearGradient>
      </defs>
      <path d={CUERPO} fill={`url(#${id})`} />
      <path d={BANDA} fill="#a16207" opacity={0.45} />
      <rect x={64} y={203} width={112} height={16} rx={4} fill={`url(#${id})`} />
      <path d="M86 240h68" stroke="#ca8a04" strokeWidth={1.5} opacity={0.6} />
      <Destello x={146} y={233} r={4} retraso={0} />
      <Destello x={96} y={246} r={3} retraso={0.8} />
      <Destello x={160} y={208} r={3} retraso={1.5} />
    </>
  );
}

export function Maceta({
  tipo,
  tierra,
  seca,
}: {
  tipo?: string | null;
  tierra: string;
  seca: boolean;
}) {
  return (
    <g>
      {tipo === "maceta_dorada" ? (
        <MacetaDorada />
      ) : tipo === "maceta_ceramica" ? (
        <MacetaCeramica />
      ) : (
        <MacetaBarro />
      )}
      <Tierra color={tierra} seca={seca} />
    </g>
  );
}

/* ---------- Cosméticos (origen = punta de la planta) ---------- */

function Sombrero() {
  return (
    <g>
      <path d="M-11 0L-10 -17Q0 -20 10 -17L11 0Z" fill="#475569" />
      <rect x={-10.6} y={-6} width={21.2} height={4} fill="#ef4444" />
      <circle cx={6} cy={-4} r={2.4} fill="#fde047" />
      <ellipse cx={0} cy={0} rx={19} ry={4.5} fill="#334155" />
      <path d="M-7 -15Q-6 -9 -6.5 -3" stroke="#fff" strokeWidth={1.2} opacity={0.25} fill="none" />
    </g>
  );
}

function Lentes() {
  return (
    <g transform="translate(0 12)">
      <path d="M-14.5 -1L-19 -4M14.5 -1L19 -4" stroke="#0f172a" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M-2 -1Q0 -3.5 2 -1" stroke="#0f172a" strokeWidth={1.6} fill="none" />
      <circle cx={-8.2} cy={0} r={6.5} fill="#111827" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={8.2} cy={0} r={6.5} fill="#111827" stroke="#0f172a" strokeWidth={1.6} />
      <ellipse cx={-10} cy={-2.4} rx={2.2} ry={1.2} fill="#fff" opacity={0.6} transform="rotate(-25 -10 -2.4)" />
      <ellipse cx={6.4} cy={-2.4} rx={2.2} ry={1.2} fill="#fff" opacity={0.6} transform="rotate(-25 6.4 -2.4)" />
    </g>
  );
}

function Corona() {
  return (
    <g>
      <path
        d="M-13 0L-14 -14L-7 -7L0 -17L7 -7L14 -14L13 0Z"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <rect x={-13} y={-3.5} width={26} height={3.5} fill="#eab308" />
      <circle cx={-14} cy={-14} r={1.9} fill="#fef08a" />
      <circle cx={0} cy={-17} r={2.1} fill="#fef08a" />
      <circle cx={14} cy={-14} r={1.9} fill="#fef08a" />
      <circle cx={0} cy={-6} r={2.4} fill="#ef4444" />
      <circle cx={-7.5} cy={-4.5} r={1.7} fill="#3b82f6" />
      <circle cx={7.5} cy={-4.5} r={1.7} fill="#22c55e" />
    </g>
  );
}

export function Cosmetico({ tipo }: { tipo: string }) {
  if (tipo === "sombrero") return <Sombrero />;
  if (tipo === "lentes") return <Lentes />;
  if (tipo === "corona") return <Corona />;
  return null;
}

/* ---------- Compañeros ---------- */

export function Abeja() {
  return (
    <g>
      <g className="aleteo">
        <ellipse cx={-1.5} cy={-6.5} rx={3.8} ry={6} transform="rotate(-22 -1.5 -6.5)" fill="#e0f2fe" stroke="#93c5fd" strokeWidth={0.7} opacity={0.9} />
        <ellipse cx={3} cy={-6.5} rx={3.8} ry={6} transform="rotate(22 3 -6.5)" fill="#e0f2fe" stroke="#93c5fd" strokeWidth={0.7} opacity={0.9} />
      </g>
      <path d="M7 0L10.5 -0.8L7 1.6Z" fill="#1f2937" />
      <ellipse cx={0} cy={0} rx={7.5} ry={5.2} fill="#facc15" />
      <path d="M-1.5 -5V5M3 -4.6V4.6" stroke="#1f2937" strokeWidth={2.2} />
      <circle cx={-7.6} cy={-0.5} r={3.7} fill="#1f2937" />
      <circle cx={-8.8} cy={-1.4} r={1} fill="#fff" />
      <path d="M-9 -3.6Q-11 -7 -12.5 -7M-7 -4Q-8 -7.5 -9.5 -8" stroke="#1f2937" strokeWidth={0.8} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Mariposa() {
  return (
    <g>
      <g className="aleteo-mariposa">
        <path d="M0 -2C-6 -14 -17 -12 -14 -3C-12 1 -5 1 0 -1Z" fill="#a855f7" />
        <path d="M0 0C-5 2 -12 4 -10 10C-8 13 -3 8 0 2Z" fill="#c084fc" />
        <path d="M0 -2C6 -14 17 -12 14 -3C12 1 5 1 0 -1Z" fill="#a855f7" />
        <path d="M0 0C5 2 12 4 10 10C8 13 3 8 0 2Z" fill="#c084fc" />
        <circle cx={-9} cy={-6} r={2} fill="#f0abfc" />
        <circle cx={9} cy={-6} r={2} fill="#f0abfc" />
        <circle cx={-6.5} cy={6} r={1.4} fill="#fde68a" />
        <circle cx={6.5} cy={6} r={1.4} fill="#fde68a" />
      </g>
      <ellipse cx={0} cy={0} rx={1.5} ry={7} fill="#3b2414" />
      <path d="M-0.5 -6.5Q-3 -11 -5 -12M0.5 -6.5Q3 -11 5 -12" stroke="#3b2414" strokeWidth={0.8} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Gato() {
  return (
    <g>
      {/* Cola */}
      <path d="M12 -5C27 -6 26 -24 18 -30" stroke="#f59e0b" strokeWidth={5} fill="none" strokeLinecap="round">
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="0 12 -5; 14 12 -5; 0 12 -5"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>
      {/* Cuerpo */}
      <ellipse cx={0} cy={-14} rx={14} ry={14} fill="#f59e0b" />
      <ellipse cx={0} cy={-10} rx={8} ry={9} fill="#fde68a" />
      <path d="M-12 -18q3 1 4 4M12 -18q-3 1 -4 4" stroke="#d97706" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <ellipse cx={-6} cy={-1} rx={4.2} ry={2.6} fill="#fbbf24" />
      <ellipse cx={6} cy={-1} rx={4.2} ry={2.6} fill="#fbbf24" />
      {/* Cabeza */}
      <path d="M-10 -36L-9 -48L-2 -42Z" fill="#f59e0b" />
      <path d="M10 -36L9 -48L2 -42Z" fill="#f59e0b" />
      <path d="M-8.5 -38L-8 -45L-4 -41.5Z" fill="#fda4af" />
      <path d="M8.5 -38L8 -45L4 -41.5Z" fill="#fda4af" />
      <circle cx={0} cy={-32} r={11} fill="#f59e0b" />
      <path d="M-2 -42.5v4M2 -42.5v4M0 -43v5" stroke="#d97706" strokeWidth={1.3} strokeLinecap="round" />
      <ellipse cx={-4.2} cy={-33} rx={1.7} ry={2.3} fill="#1f2937" />
      <ellipse cx={4.2} cy={-33} rx={1.7} ry={2.3} fill="#1f2937" />
      <circle cx={-4.6} cy={-33.8} r={0.6} fill="#fff" />
      <circle cx={3.8} cy={-33.8} r={0.6} fill="#fff" />
      <path d="M-1.4 -29.6L1.4 -29.6L0 -28Z" fill="#f472b6" />
      <path d="M-2.4 -26.6Q-1.2 -25.6 0 -27.6Q1.2 -25.6 2.4 -26.6" stroke="#7c2d12" strokeWidth={0.8} fill="none" strokeLinecap="round" />
      <path d="M-5 -28.5L-12 -29.5M-5 -27.5L-12 -26.5M5 -28.5L12 -29.5M5 -27.5L12 -26.5" stroke="#7c2d12" strokeWidth={0.5} opacity={0.7} />
    </g>
  );
}

/* ---------- Íconos para la tienda ---------- */

const VISTAS: Record<string, string> = {
  maceta_barro: "58 196 124 64",
  maceta_ceramica: "58 196 124 64",
  maceta_dorada: "58 196 124 64",
  sombrero: "-22 -25 44 34",
  lentes: "-22 -10 44 34",
  corona: "-22 -25 44 34",
  abeja: "-16 -17 30 28",
  mariposa: "-18 -16 36 32",
  gato: "-22 -52 52 56",
};

export function IconoArticulo({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox={VISTAS[id] ?? "0 0 10 10"} className={className} aria-hidden="true">
      {id.startsWith("maceta") ? (
        <Maceta tipo={id} tierra="#5b3a1e" seca={false} />
      ) : id === "abeja" ? (
        <Abeja />
      ) : id === "mariposa" ? (
        <Mariposa />
      ) : id === "gato" ? (
        <Gato />
      ) : (
        <Cosmetico tipo={id} />
      )}
    </svg>
  );
}
