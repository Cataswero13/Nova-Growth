"use client";
// Carrito guardado en el navegador (sobrevive al cambiar de pestaña o cerrar la app).
import { useSyncExternalStore } from "react";
import type { Tamano } from "@/lib/tipos";

export interface ItemCarrito {
  productoId: string;
  tamano: Tamano | "unico";
  cantidad: number;
}
const CLAVE = "club-carrito";
const VACIO: ItemCarrito[] = [];
let cache: ItemCarrito[] | null = null;
const oyentes = new Set<() => void>();

function leer(): ItemCarrito[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
  } catch {
    cache = [];
  }
  return cache!;
}
function escribir(items: ItemCarrito[]) {
  cache = items;
  localStorage.setItem(CLAVE, JSON.stringify(items));
  oyentes.forEach((f) => f());
}

export const carrito = {
  agregar(it: ItemCarrito) {
    const items = [...leer()];
    const i = items.findIndex((x) => x.productoId === it.productoId && x.tamano === it.tamano);
    if (i >= 0) items[i] = { ...items[i], cantidad: Math.min(10, items[i].cantidad + it.cantidad) };
    else items.push(it);
    escribir(items);
  },
  cambiar(i: number, cantidad: number) {
    const items = [...leer()];
    if (cantidad <= 0) items.splice(i, 1);
    else items[i] = { ...items[i], cantidad: Math.min(10, cantidad) };
    escribir(items);
  },
  vaciar: () => escribir([]),
};

export function useCarrito() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    leer,
    () => VACIO,
  );
}
