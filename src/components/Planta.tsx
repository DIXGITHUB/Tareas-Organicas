"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Abeja, Cosmetico, Gato, Maceta, Mariposa } from "@/components/Accesorios";
import { ETAPAS } from "@/lib/etapas";


/* ---------- Salud ---------- */

type Estado = "sana" | "debil" | "marchita";

const PALETAS = {
  sana: {
    hoja: "#4caf50",
    hojaOscura: "#2e7d32",
    tallo: "#3f7d2a",
    petalo: "#f472b6",
    petaloOscuro: "#db2777",
    centro: "#facc15",
    boton: "#f9a8d4",
    copa: "#43a047",
    copaOscura: "#2e7d32",
    tierra: "#5b3a1e",
    semilla: "#8b5a2b",
    tronco: "#7b5236",
  },
  debil: {
    hoja: "#d2bf3c",
    hojaOscura: "#9c8a1f",
    tallo: "#7d8a2c",
    petalo: "#f7c3da",
    petaloOscuro: "#e59bbd",
    centro: "#e9c75a",
    boton: "#e8c9a8",
    copa: "#bfb33a",
    copaOscura: "#8f8524",
    tierra: "#6e4a2a",
    semilla: "#8b5a2b",
    tronco: "#7b5236",
  },
  marchita: {
    hoja: "#8d6a3f",
    hojaOscura: "#634626",
    tallo: "#7a5a35",
    petalo: "#a8826a",
    petaloOscuro: "#7d5d48",
    centro: "#6b5032",
    boton: "#8d6a4f",
    copa: "#8a6a42",
    copaOscura: "#634a2c",
    tierra: "#9c7f5f",
    semilla: "#6b4a2b",
    tronco: "#6b4a30",
  },
};

type Paleta = (typeof PALETAS)[Estado];

/** Cuánto se doblan las hojas hacia abajo (grados), según la salud. */
const CAIDA: Record<Estado, number> = { sana: 0, debil: 38, marchita: 68 };
/** Las hojas marchitas se arrugan y encogen. */
const TAMANO_HOJA: Record<Estado, number> = { sana: 1, debil: 0.97, marchita: 0.8 };
/** La planta entera se inclina cuando le falta salud. */
const INCLINACION: Record<Estado, number> = { sana: 0, debil: 2, marchita: 6 };

function estadoDeSalud(salud: number): Estado {
  if (salud < 30) return "marchita";
  if (salud < 60) return "debil";
  return "sana";
}

interface Ctx {
  p: Paleta;
  estado: Estado;
}

const T = "planta-t"; // clase con transiciones suaves de color y forma

/* ---------- Piezas ---------- */

type Punto = [number, number];

/** Redondea a 2 decimales: evita que servidor y navegador difieran por decimales de punto flotante. */
const n = (v: number) => Math.round(v * 100) / 100;

function Hoja({
  x,
  y,
  dir,
  largo,
  redonda = false,
  ctx,
}: {
  x: number;
  y: number;
  /** Dirección en grados: 0 = derecha, -90 = arriba. */
  dir: number;
  largo: number;
  redonda?: boolean;
  ctx: Ctx;
}) {
  const izquierda = Math.cos((dir * Math.PI) / 180) < 0;
  const angulo = n(izquierda ? 180 - dir : dir);
  const L = n(largo);
  const W = n(L * (redonda ? 0.42 : 0.28));
  const caida = CAIDA[ctx.estado] * (redonda ? 0.7 : 1);
  return (
    <g transform={`translate(${n(x)} ${n(y)}) scale(${izquierda ? -1 : 1} 1) rotate(${angulo})`}>
      <g
        className={T}
        style={{ transform: `rotate(${caida}deg) scale(${TAMANO_HOJA[ctx.estado]})` }}
      >
        <path
          className={T}
          d={`M0 0C${n(L * 0.25)} ${-W} ${n(L * 0.7)} ${-W} ${L} 0C${n(L * 0.7)} ${W} ${n(L * 0.25)} ${W} 0 0Z`}
          style={{ fill: ctx.p.hoja, stroke: ctx.p.hojaOscura }}
          strokeWidth={0.8}
        />
        <path
          className={T}
          d={`M${n(L * 0.08)} 0L${n(L * 0.85)} 0`}
          style={{ stroke: ctx.p.hojaOscura }}
          strokeWidth={0.8}
          strokeLinecap="round"
          opacity={0.7}
        />
      </g>
    </g>
  );
}

function Flor({ x, y, r, ctx }: { x: number; y: number; r: number; ctx: Ctx }) {
  const marchita = ctx.estado === "marchita";
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={T}
        style={{
          transform: marchita
            ? "rotate(35deg) scale(0.78)"
            : ctx.estado === "debil"
              ? "rotate(12deg) scale(0.92)"
              : "none",
        }}
      >
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            className={T}
            cx={0}
            cy={-r * 0.55}
            rx={r * 0.4}
            ry={r * 0.62}
            transform={`rotate(${a})`}
            style={{ fill: ctx.p.petalo, stroke: ctx.p.petaloOscuro }}
            strokeWidth={0.7}
          />
        ))}
        <circle className={T} r={r * 0.32} style={{ fill: ctx.p.centro }} />
      </g>
    </g>
  );
}

function Boton({ x, y, dir, ctx }: { x: number; y: number; dir: number; ctx: Ctx }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${dir + 90})`}>
      <g
        className={T}
        style={{ transform: ctx.estado === "marchita" ? "rotate(40deg) scale(0.85)" : "none" }}
      >
        <ellipse
          className={T}
          cx={0}
          cy={-6}
          rx={3.6}
          ry={6.2}
          style={{ fill: ctx.p.boton, stroke: ctx.p.petaloOscuro }}
          strokeWidth={0.7}
        />
        <path
          className={T}
          d="M0 0C-4 -2 -4.5 -6 -3 -8.5L0 -3L3 -8.5C4.5 -6 4 -2 0 0Z"
          style={{ fill: ctx.p.hoja }}
        />
      </g>
    </g>
  );
}

/* ---------- Ramas (curvas con hojas) ---------- */

interface HojaEnRama {
  t: number;
  lado: 1 | -1;
  largo: number;
  redonda?: boolean;
  abre?: number;
}

interface Rama {
  desde: Punto;
  control: Punto;
  hasta: Punto;
  ancho: number;
  hojas: HojaEnRama[];
  punta?: {
    hojas?: number;
    abre?: number;
    redonda?: boolean;
    sinCentro?: boolean;
    adorno?: "boton" | "flor";
    r?: number;
  };
  /** Botones o flores extra a lo largo de la rama. */
  adornos?: { t: number; lado: 1 | -1 }[];
}

function puntoEn(r: Rama, t: number): { x: number; y: number; ang: number } {
  const [x0, y0] = r.desde;
  const [cx, cy] = r.control;
  const [x1, y1] = r.hasta;
  const u = 1 - t;
  const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
  const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
  const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
  const dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy);
  return { x: n(x), y: n(y), ang: n((Math.atan2(dy, dx) * 180) / Math.PI) };
}

/** Hojas alternadas a lo largo de una rama, más pequeñas hacia la punta. */
function alternas(ts: number[], largo: number): HojaEnRama[] {
  return ts.map((t, i) => ({ t, lado: i % 2 ? -1 : 1, largo: largo * (1 - t * 0.25) }));
}

function escalar(ramas: Rama[], s: number): Rama[] {
  const e = ([x, y]: Punto): Punto => [x * s, y * s];
  return ramas.map((r) => ({
    ...r,
    desde: e(r.desde),
    control: e(r.control),
    hasta: e(r.hasta),
    ancho: r.ancho * (1 + (s - 1) * 0.6),
    hojas: r.hojas.map((h) => ({ ...h, largo: h.largo * (1 + (s - 1) * 0.5) })),
  }));
}

function DibujarRamas({ ramas, ctx }: { ramas: Rama[]; ctx: Ctx }) {
  const tallos: ReactNode[] = [];
  const hojas: ReactNode[] = [];
  const adornos: ReactNode[] = [];

  ramas.forEach((r, i) => {
    tallos.push(
      <path
        key={`t${i}`}
        className={T}
        d={`M${n(r.desde[0])} ${n(r.desde[1])}Q${n(r.control[0])} ${n(r.control[1])} ${n(r.hasta[0])} ${n(r.hasta[1])}`}
        fill="none"
        style={{ stroke: ctx.p.tallo }}
        strokeWidth={r.ancho}
        strokeLinecap="round"
      />,
    );

    r.hojas.forEach((h, j) => {
      const { x, y, ang } = puntoEn(r, h.t);
      hojas.push(
        <Hoja
          key={`h${i}-${j}`}
          x={x}
          y={y}
          dir={ang + h.lado * (h.abre ?? 55)}
          largo={h.largo}
          redonda={h.redonda}
          ctx={ctx}
        />,
      );
    });

    const fin = puntoEn(r, 1);
    const pu = r.punta;
    if (pu?.hojas) {
      const abre = pu.abre ?? 35;
      hojas.push(
        <Hoja key={`pa${i}`} x={fin.x} y={fin.y} dir={fin.ang - abre} largo={pu.hojas} redonda={pu.redonda} ctx={ctx} />,
        <Hoja key={`pb${i}`} x={fin.x} y={fin.y} dir={fin.ang + abre} largo={pu.hojas} redonda={pu.redonda} ctx={ctx} />,
      );
      if (!pu.sinCentro && !pu.adorno) {
        hojas.push(
          <Hoja key={`pc${i}`} x={fin.x} y={fin.y} dir={fin.ang} largo={pu.hojas * 0.7} ctx={ctx} />,
        );
      }
    }
    if (pu?.adorno === "boton") {
      adornos.push(<Boton key={`pb${i}`} x={fin.x} y={fin.y} dir={fin.ang} ctx={ctx} />);
    } else if (pu?.adorno === "flor") {
      adornos.push(<Flor key={`pf${i}`} x={fin.x} y={fin.y} r={pu.r ?? 10} ctx={ctx} />);
    }

    r.adornos?.forEach((a, j) => {
      const { x, y, ang } = puntoEn(r, a.t);
      const d = ((ang + a.lado * 55) * Math.PI) / 180;
      const ex = n(x + Math.cos(d) * 9);
      const ey = n(y + Math.sin(d) * 9);
      tallos.push(
        <path
          key={`at${i}-${j}`}
          className={T}
          d={`M${x} ${y}L${ex} ${ey}`}
          style={{ stroke: ctx.p.tallo }}
          strokeWidth={1.6}
          strokeLinecap="round"
        />,
      );
      adornos.push(
        pu?.adorno === "flor" ? (
          <Flor key={`a${i}-${j}`} x={ex} y={ey} r={(pu.r ?? 10) * 0.8} ctx={ctx} />
        ) : (
          <Boton key={`a${i}-${j}`} x={ex} y={ey} dir={n((d * 180) / Math.PI)} ctx={ctx} />
        ),
      );
    });
  });

  return (
    <>
      {tallos}
      {hojas}
      {adornos}
    </>
  );
}

/* ---------- Etapas ---------- */

const BROTE: Rama[] = [
  {
    desde: [0, 0],
    control: [2, -13],
    hasta: [0, -26],
    ancho: 3,
    hojas: [],
    punta: { hojas: 12, abre: 62, redonda: true, sinCentro: true },
  },
];

const PLANTITA: Rama[] = [
  {
    desde: [0, 0],
    control: [-3, -22],
    hasta: [0, -44],
    ancho: 3.5,
    hojas: [
      { t: 0.45, lado: 1, largo: 11, redonda: true, abre: 80 },
      { t: 0.45, lado: -1, largo: 11, redonda: true, abre: 80 },
    ],
    punta: { hojas: 17, abre: 42 },
  },
];

const PLANTA_JOVEN: Rama[] = [
  {
    desde: [0, 0],
    control: [5, -35],
    hasta: [0, -70],
    ancho: 4.5,
    hojas: alternas([0.22, 0.38, 0.54, 0.7, 0.84], 22),
    punta: { hojas: 14 },
  },
];

const PLANTA: Rama[] = [
  {
    desde: [0, 0],
    control: [-5, -50],
    hasta: [0, -96],
    ancho: 5.5,
    hojas: alternas([0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.89], 27),
    punta: { hojas: 16 },
  },
  { desde: [1, -40], control: [14, -52], hasta: [30, -70], ancho: 3, hojas: alternas([0.55], 18), punta: { hojas: 13 } },
  { desde: [-1, -58], control: [-14, -66], hasta: [-28, -82], ancho: 2.5, hojas: [], punta: { hojas: 12 } },
];

const ARBUSTO: Rama[] = [
  { desde: [0, 0], control: [4, -60], hasta: [0, -122], ancho: 6, hojas: alternas([0.22, 0.34, 0.46, 0.58, 0.7, 0.82], 25), punta: { hojas: 16 } },
  { desde: [0, -12], control: [-30, -45], hasta: [-44, -100], ancho: 4.5, hojas: alternas([0.3, 0.48, 0.66, 0.82], 23), punta: { hojas: 15 } },
  { desde: [0, -12], control: [32, -50], hasta: [46, -104], ancho: 4.5, hojas: alternas([0.3, 0.48, 0.66, 0.82], 23), punta: { hojas: 15 } },
  { desde: [-2, -32], control: [-34, -44], hasta: [-58, -64], ancho: 3, hojas: alternas([0.45, 0.75], 20), punta: { hojas: 13 } },
  { desde: [2, -38], control: [36, -48], hasta: [60, -68], ancho: 3, hojas: alternas([0.45, 0.75], 20), punta: { hojas: 13 } },
];

function conAdornos(base: Rama[], escala: number, adorno: "boton" | "flor"): Rama[] {
  return escalar(base, escala).map((r, i) => ({
    ...r,
    punta: { hojas: (r.punta?.hojas ?? 14) * 0.85, abre: 55, adorno, r: 10.5 },
    adornos: i < 3 ? [{ t: 0.62, lado: i === 2 ? 1 : -1 }] : undefined,
  }));
}

const ARBUSTO_BOTONES = conAdornos(ARBUSTO, 1.1, "boton");
const EN_FLOR = conAdornos(ARBUSTO, 1.2, "flor");

function Semilla({ ctx }: { ctx: Ctx }) {
  return (
    <g>
      <ellipse className={T} cx={0} cy={-3} rx={7.5} ry={4.8} style={{ fill: ctx.p.semilla }} />
      <ellipse cx={-2.2} cy={-4.8} rx={2.6} ry={1.2} fill="#fff" opacity={0.35} />
    </g>
  );
}

function Germinando({ ctx }: { ctx: Ctx }) {
  return (
    <g>
      <path d="M-5 0Q-7.5 5 -5.5 10M-3 0Q-1 4 -2 8" stroke="#e8d5b0" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <g transform="translate(-4 -3) rotate(-18)">
        <ellipse className={T} rx={7.5} ry={4.8} style={{ fill: ctx.p.semilla }} />
        <path d="M-2 -4.6L0 -1.5L2 -4.4" stroke="#3b2414" strokeWidth={0.9} fill="none" />
      </g>
      <path
        className={T}
        d="M-2 -6C-2 -16 7 -21 9 -13"
        fill="none"
        style={{ stroke: ctx.p.tallo }}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <ellipse className={T} cx={9} cy={-11.5} rx={2.6} ry={3.6} style={{ fill: ctx.p.hoja }} />
    </g>
  );
}

const COPA: [number, number, number][] = [
  [-62, -106, 26],
  [62, -108, 26],
  [-42, -136, 34],
  [42, -138, 34],
  [-22, -114, 30],
  [22, -112, 30],
  [0, -130, 36],
  [0, -160, 38],
  [-30, -170, 26],
  [30, -168, 26],
];

const FLORES_ARBOL: Punto[] = [
  [-55, -110], [-35, -150], [-10, -120], [18, -140], [45, -125], [60, -98], [-20, -175],
  [10, -186], [35, -164], [-46, -130], [0, -150], [28, -104], [-64, -92], [-5, -98],
];

function Arbol({ ctx }: { ctx: Ctx }) {
  const r = ctx.estado === "marchita" ? 0.78 : ctx.estado === "debil" ? 0.94 : 1;
  const flores =
    ctx.estado === "sana" ? FLORES_ARBOL : ctx.estado === "debil" ? FLORES_ARBOL.filter((_, i) => i % 2 === 0) : FLORES_ARBOL.filter((_, i) => i % 4 === 0);
  const tronco = { stroke: ctx.p.tronco };
  return (
    <g>
      <path d="M-14 2Q-8 -4 -6 -14L6 -14Q8 -4 14 2Z" className={T} style={{ fill: ctx.p.tronco }} />
      <path className={T} d="M0 0C-2 -30 4 -60 0 -96" fill="none" style={tronco} strokeWidth={14} strokeLinecap="round" />
      <path className={T} d="M0 -68Q-25 -88 -48 -118" fill="none" style={tronco} strokeWidth={7} strokeLinecap="round" />
      <path className={T} d="M0 -74Q26 -94 50 -120" fill="none" style={tronco} strokeWidth={7} strokeLinecap="round" />
      <path className={T} d="M0 -94Q2 -124 0 -150" fill="none" style={tronco} strokeWidth={6} strokeLinecap="round" />
      {COPA.map(([x, y, rad], i) => (
        <circle key={`s${i}`} className={T} cx={x + 3} cy={y + 5} r={rad * r} style={{ fill: ctx.p.copaOscura }} />
      ))}
      {COPA.map(([x, y, rad], i) => (
        <circle key={`c${i}`} className={T} cx={x} cy={y} r={rad * r} style={{ fill: ctx.p.copa }} />
      ))}
      {flores.map(([x, y], i) => (
        <Flor key={`f${x},${y}`} x={x} y={y} r={i % 3 === 0 ? 7.5 : 6} ctx={ctx} />
      ))}
    </g>
  );
}

const ALTURA = [6, 16, 30, 50, 76, 100, 128, 142, 158, 200];

/** Dónde va el cosmético en cada etapa: [x, y, escala] (coordenadas de la planta). */
const ANCLA_COSMETICO: [number, number, number][] = [
  [0, -8, 0.4],
  [9, -15, 0.4],
  [0, -28, 0.5],
  [0, -50, 0.6],
  [0, -76, 0.7],
  [0, -102, 0.8],
  [0, -128, 0.9],
  [0, -142, 0.95],
  [0, -158, 1],
  [0, -184, 1.1],
];

function contenidoEtapa(etapa: number, ctx: Ctx): ReactNode {
  switch (etapa) {
    case 0:
      return <Semilla ctx={ctx} />;
    case 1:
      return <Germinando ctx={ctx} />;
    case 2:
      return <DibujarRamas ramas={BROTE} ctx={ctx} />;
    case 3:
      return <DibujarRamas ramas={PLANTITA} ctx={ctx} />;
    case 4:
      return <DibujarRamas ramas={PLANTA_JOVEN} ctx={ctx} />;
    case 5:
      return <DibujarRamas ramas={PLANTA} ctx={ctx} />;
    case 6:
      return <DibujarRamas ramas={ARBUSTO} ctx={ctx} />;
    case 7:
      return <DibujarRamas ramas={ARBUSTO_BOTONES} ctx={ctx} />;
    case 8:
      return <DibujarRamas ramas={EN_FLOR} ctx={ctx} />;
    default:
      return <Arbol ctx={ctx} />;
  }
}

/* ---------- Decoración: maceta, hojas caídas, chispas, pétalos ---------- */

function HojasCaidas({ ctx }: { ctx: Ctx }) {
  if (ctx.estado === "sana") return null;
  const hojas =
    ctx.estado === "debil"
      ? [{ x: 92, y: 208, r: 165 }]
      : [
          { x: 88, y: 208, r: 170 },
          { x: 140, y: 207, r: 12 },
          { x: 152, y: 209, r: -170 },
        ];
  return (
    <g>
      {hojas.map((h) => (
        <path
          key={`${h.x}`}
          transform={`translate(${h.x} ${h.y}) rotate(${h.r}) scale(1 0.55)`}
          d="M0 0C3 -4 9 -4 12 0C9 4 3 4 0 0Z"
          className={T}
          style={{ fill: ctx.p.hoja, stroke: ctx.p.hojaOscura }}
          strokeWidth={0.6}
        />
      ))}
    </g>
  );
}

const CHISPAS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  const d = 34 + (i % 3) * 10;
  return { dx: n(Math.cos(a) * d), dy: n(Math.sin(a) * d), retraso: (i % 4) * 60 };
});

function Chispas({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {CHISPAS.map((c, i) => (
        <circle
          key={i}
          r={i % 2 ? 2.2 : 3}
          fill={i % 2 ? "#facc15" : "#86efac"}
          className="planta-chispa"
          style={
            {
              "--dx": `${c.dx}px`,
              "--dy": `${c.dy}px`,
              animationDelay: `${c.retraso}ms`,
            } as CSSProperties
          }
        />
      ))}
    </g>
  );
}

function PetalosCayendo({ ctx }: { ctx: Ctx }) {
  return (
    <g>
      {[
        { x: -40, y: -120, d: 0 },
        { x: 30, y: -140, d: 1.6 },
        { x: 55, y: -100, d: 3.1 },
      ].map((p) => (
        <ellipse
          key={p.x}
          cx={p.x}
          cy={p.y}
          rx={2.6}
          ry={1.7}
          fill={ctx.p.petalo}
          className="planta-petalo"
          style={{ animationDelay: `${p.d}s` }}
        />
      ))}
    </g>
  );
}

/* ---------- Componente principal ---------- */

export interface PlantaProps {
  /** Etapa de crecimiento, de 0 (semilla) a 9 (árbol florecido). */
  etapa: number;
  /** Salud de 0 a 100. Bajo 60 se debilita; bajo 30 se marchita. */
  salud: number;
  className?: string;
  /** Lo equipado desde la tienda (ids de artículos). */
  equipo?: {
    maceta?: string | null;
    cosmetico?: string | null;
    companero?: string | null;
  };
}

export default function Planta({ etapa, salud, className, equipo }: PlantaProps) {
  const e = Math.max(0, Math.min(ETAPAS.length - 1, Math.round(etapa)));
  const s = Math.max(0, Math.min(100, salud));
  const estado = estadoDeSalud(s);
  const ctx: Ctx = { p: PALETAS[estado], estado };

  // Recordamos la etapa anterior para animar solo cuando la planta sube.
  const [anterior, setAnterior] = useState(e);
  const [subio, setSubio] = useState(false);
  if (e !== anterior) {
    setSubio(e > anterior);
    setAnterior(e);
  }

  const etiqueta = `${ETAPAS[e]}, ${
    estado === "sana" ? "sana" : estado === "debil" ? "con hojas amarillas" : "marchita"
  } (salud ${Math.round(s)} de 100)`;

  return (
    <svg viewBox="0 0 240 260" role="img" aria-label={etiqueta} className={className}>
      <Maceta tipo={equipo?.maceta} tierra={ctx.p.tierra} seca={estado === "marchita"} />
      <g transform="translate(120 208)">
        <g className={T} style={{ transform: `rotate(${INCLINACION[estado]}deg)` }}>
          <g className={estado === "sana" && e >= 2 ? "planta-mece" : undefined}>
            <g key={e} className={subio ? "planta-crece" : "planta-aparece"}>
              {contenidoEtapa(e, ctx)}
              {estado === "sana" && e >= 8 && <PetalosCayendo ctx={ctx} />}
              {equipo?.cosmetico && (
                <g
                  transform={`translate(${ANCLA_COSMETICO[e][0]} ${ANCLA_COSMETICO[e][1]}) scale(${ANCLA_COSMETICO[e][2]})`}
                >
                  <Cosmetico tipo={equipo.cosmetico} />
                </g>
              )}
            </g>
          </g>
        </g>
        {subio && <Chispas key={e} y={-ALTURA[e] * 0.6} />}
        {equipo?.companero === "abeja" && (
          <g transform={`translate(56 ${-Math.max(46, ALTURA[e] * 0.62)})`}>
            <g className="vuelo-abeja">
              <Abeja />
            </g>
          </g>
        )}
        {equipo?.companero === "mariposa" && (
          <g transform={`translate(-58 ${-Math.max(56, ALTURA[e] * 0.78)})`}>
            <g className="vuelo-mariposa">
              <Mariposa />
            </g>
          </g>
        )}
      </g>
      {equipo?.companero === "gato" && (
        <g transform="translate(210 254)">
          <Gato />
        </g>
      )}
      {e >= 3 && <HojasCaidas ctx={ctx} />}
    </svg>
  );
}
