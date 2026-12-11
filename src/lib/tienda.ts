export type Categoria = "maceta" | "cosmetico" | "companero";

export const CATEGORIAS: { id: Categoria; nombre: string; emoji: string }[] = [
  { id: "maceta", nombre: "Macetas", emoji: "🪴" },
  { id: "cosmetico", nombre: "Cosméticos", emoji: "🎩" },
  { id: "companero", nombre: "Compañeros", emoji: "🐝" },
];

export interface Articulo {
  id: string;
  categoria: Categoria;
  nombre: string;
  precio: number;
  orden: number;
}

export interface Equipo {
  maceta: string | null;
  cosmetico: string | null;
  companero: string | null;
}

/** Lo equipado según las columnas de profiles (por defecto, maceta de barro). */
export function equipoDePerfil(p: {
  maceta_equipada?: string | null;
  cosmetico_equipado?: string | null;
  companero_equipado?: string | null;
}): Equipo {
  return {
    maceta: p.maceta_equipada ?? "maceta_barro",
    cosmetico: p.cosmetico_equipado ?? null,
    companero: p.companero_equipado ?? null,
  };
}

/** Respuesta de comprar_articulo y equipar_articulo. */
export interface RespuestaTienda {
  coins: number;
  maceta_equipada: string;
  cosmetico_equipado: string | null;
  companero_equipado: string | null;
}
