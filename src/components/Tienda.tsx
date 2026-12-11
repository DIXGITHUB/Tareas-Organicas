"use client";

import { useState } from "react";
import { IconoArticulo } from "@/components/Accesorios";
import Planta from "@/components/Planta";
import type { Perfil } from "@/lib/perfil";
import { crearClienteNavegador } from "@/lib/supabase/client";
import {
  CATEGORIAS,
  equipoDePerfil,
  type Articulo,
  type Categoria,
  type Equipo,
  type RespuestaTienda,
} from "@/lib/tienda";

function traducirError(mensaje: string): string {
  if (mensaje.includes("No te alcanzan")) return "No te alcanzan las coins. ¡Completa más tareas! 🌱";
  if (mensaje.includes("Ya lo tienes")) return "Ya tienes ese artículo.";
  if (mensaje.includes("Primero tienes que comprarlo")) return "Primero tienes que comprarlo.";
  return "No se pudo completar. Revisa tu conexión e inténtalo de nuevo.";
}

export default function Tienda({
  perfil,
  articulos,
  compradosIniciales,
}: {
  perfil: Perfil;
  articulos: Articulo[];
  compradosIniciales: string[];
}) {
  const [coins, setCoins] = useState(perfil.coins);
  const [equipo, setEquipo] = useState<Equipo>(equipoDePerfil(perfil));
  const [comprados, setComprados] = useState(() => new Set(compradosIniciales));
  const [categoria, setCategoria] = useState<Categoria>("maceta");
  const [probando, setProbando] = useState<Articulo | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const loTiene = (a: Articulo) => a.precio === 0 || comprados.has(a.id);
  const estaEquipado = (a: Articulo) => equipo[a.categoria] === a.id;

  // Vista previa: lo equipado + lo que estás probando.
  const vista: Equipo = probando ? { ...equipo, [probando.categoria]: probando.id } : equipo;

  function aplicar(r: RespuestaTienda) {
    setCoins(r.coins);
    setEquipo(equipoDePerfil(r));
  }

  async function comprar(a: Articulo) {
    if (!window.confirm(`¿Comprar ${a.nombre} por ${a.precio} coins?`)) return;
    setMensaje(null);
    setOcupado(a.id);
    const { data, error } = await crearClienteNavegador().rpc("comprar_articulo", {
      p_articulo: a.id,
    });
    setOcupado(null);
    if (error) return setMensaje({ tipo: "error", texto: traducirError(error.message) });
    aplicar(data as RespuestaTienda);
    setComprados((s) => new Set(s).add(a.id));
    setProbando(null);
    setMensaje({ tipo: "ok", texto: `¡${a.nombre} es tuyo y ya lo tienes puesto! ✨` });
  }

  async function equipar(a: Articulo, quitar: boolean) {
    setMensaje(null);
    setOcupado(a.id);
    const { data, error } = await crearClienteNavegador().rpc("equipar_articulo", {
      p_categoria: a.categoria,
      p_articulo: quitar ? null : a.id,
    });
    setOcupado(null);
    if (error) return setMensaje({ tipo: "error", texto: traducirError(error.message) });
    aplicar(data as RespuestaTienda);
    setProbando(null);
  }

  const lista = articulos.filter((a) => a.categoria === categoria);

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full">
        <Planta
          etapa={perfil.etapa - 1}
          salud={perfil.salud}
          equipo={vista}
          className="mx-auto h-auto w-full max-w-[15rem]"
        />
        {probando && (
          <p className="absolute inset-x-0 top-0 mx-auto w-fit rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm dark:bg-emerald-900/90 dark:text-emerald-50">
            👀 Probando: {probando.nombre}
          </p>
        )}
      </div>
      <p className="text-sm font-medium opacity-70">{perfil.nombre_planta}</p>

      <div
        role="tablist"
        aria-label="Categorías"
        className="mt-5 grid w-full grid-cols-3 gap-1 rounded-3xl bg-emerald-100 p-1 dark:bg-emerald-900"
      >
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={categoria === c.id}
            onClick={() => {
              setCategoria(c.id);
              setProbando(null);
            }}
            className={`flex flex-col items-center gap-0.5 rounded-[1.25rem] px-1 py-2 text-[13px] leading-tight font-semibold transition ${
              categoria === c.id
                ? "bg-white text-emerald-800 shadow-sm dark:bg-emerald-700 dark:text-white"
                : "text-emerald-800/70 dark:text-emerald-100/70"
            }`}
          >
            <span className="text-lg" aria-hidden="true">
              {c.emoji}
            </span>
            {c.nombre}
          </button>
        ))}
      </div>

      {mensaje && (
        <p
          role={mensaje.tipo === "error" ? "alert" : "status"}
          className={`mt-4 w-full rounded-2xl px-4 py-3 text-left text-sm ${
            mensaje.tipo === "error"
              ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
              : "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-50"
          }`}
        >
          {mensaje.texto}
        </p>
      )}

      <ul className="mt-4 grid w-full grid-cols-2 gap-3">
        {lista.map((a) => {
          const tiene = loTiene(a);
          const equipado = estaEquipado(a);
          const alcanza = coins >= a.precio;
          const seleccionado = probando?.id === a.id;
          // La maceta de barro no se "quita": es la de siempre.
          const sePuedeQuitar = equipado && a.categoria !== "maceta";
          return (
            <li
              key={a.id}
              className={`flex flex-col items-center rounded-3xl border-2 bg-white/80 p-3 shadow-sm transition dark:bg-emerald-950/60 ${
                equipado
                  ? "border-emerald-500"
                  : seleccionado
                    ? "border-amber-400"
                    : "border-transparent"
              }`}
            >
              <button
                type="button"
                onClick={() => setProbando(seleccionado || equipado ? null : a)}
                aria-label={`Probar ${a.nombre} en tu planta`}
                className="grid h-20 w-full place-items-center rounded-2xl bg-emerald-50 transition active:scale-95 dark:bg-emerald-900/50"
              >
                <IconoArticulo id={a.id} className="h-16 w-full" />
              </button>
              <p className="mt-2 text-sm leading-tight font-semibold">{a.nombre}</p>
              <p className="mt-0.5 text-xs opacity-70">
                {tiene ? (equipado ? "Equipado ✓" : "Es tuyo") : `${a.precio} 🪙`}
              </p>
              <button
                type="button"
                disabled={ocupado !== null || (!tiene && !alcanza) || (equipado && !sePuedeQuitar)}
                onClick={() => (tiene ? equipar(a, sePuedeQuitar) : comprar(a))}
                className={`mt-2 w-full rounded-full px-3 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-50 ${
                  !tiene
                    ? "bg-amber-500 text-white"
                    : equipado
                      ? "border-2 border-emerald-600 text-emerald-700 dark:text-emerald-300"
                      : "bg-emerald-600 text-white"
                }`}
              >
                {ocupado === a.id
                  ? "…"
                  : !tiene
                    ? alcanza
                      ? "Comprar"
                      : `Faltan ${a.precio - coins} 🪙`
                    : sePuedeQuitar
                      ? "Quitar"
                      : equipado
                        ? "Puesto"
                        : "Equipar"}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-xs opacity-50">Toca un dibujo para probarlo en tu planta antes de comprar.</p>

      <p className="sr-only" aria-live="polite">
        Tienes {coins} coins
      </p>
      <CoinsFlotantes coins={coins} />
    </div>
  );
}

function CoinsFlotantes({ coins }: { coins: number }) {
  return (
    <div className="fixed right-4 bottom-4 z-10 rounded-full bg-amber-400 px-4 py-2 text-base font-bold text-amber-950 shadow-lg">
      🪙 {coins}
    </div>
  );
}
