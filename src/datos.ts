/* Tablas copiadas de la hoja "tablas" de CAPACITORES.xlsm */

/** Nomenclatura → tensión máxima de trabajo (V). Hoja tablas, A:B. */
export const TENSIONES: Record<string, number> = {
  '1H': 50,
  '2A': 100,
  '2D': 200,
  '2E': 250,
  '2G': 400,
  '2J': 630,
  GY: 5000,
};

/** Letra → tolerancia. Hoja tablas, D:E. */
export const TOLERANCIAS: Record<string, string> = {
  A: '±0,05 pF',
  B: '±0,1 pF',
  C: '±0,25 pF',
  D: '±0,5 pF',
  E: '±0,5%',
  F: '±1%',
  G: '±2%',
  H: '±3%',
  J: '±5%',
  K: '±10%',
  L: '±15%',
  M: '±20%',
  N: '±30%',
  P: '−0% +100%',
  S: '−20% +50%',
  W: '−0% +200%',
  X: '−20% +40%',
  Z: '−20% +80%',
};

export type ColorId =
  | 'Negro' | 'Marron' | 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde'
  | 'Azul' | 'Violeta' | 'Gris' | 'Blanco' | 'Dorado' | 'Plateado';

export interface ColorBanda {
  id: ColorId;
  nombre: string;
  hex: string;
  /** Texto legible encima del color. */
  tinta: string;
  digito: number | null;
  multiplo: number;
  tolerancia: string | null;
}

/** Código de colores. Hoja tablas, G:M. */
export const COLORES: ColorBanda[] = [
  { id: 'Negro', nombre: 'Negro', hex: '#16161a', tinta: '#fff', digito: 0, multiplo: 1, tolerancia: null },
  { id: 'Marron', nombre: 'Marrón', hex: '#7a4524', tinta: '#fff', digito: 1, multiplo: 10, tolerancia: '±1%' },
  { id: 'Rojo', nombre: 'Rojo', hex: '#d8322f', tinta: '#fff', digito: 2, multiplo: 100, tolerancia: '±2%' },
  { id: 'Naranja', nombre: 'Naranja', hex: '#f07a1a', tinta: '#1a1206', digito: 3, multiplo: 1e3, tolerancia: null },
  { id: 'Amarillo', nombre: 'Amarillo', hex: '#f6cf2c', tinta: '#1a1206', digito: 4, multiplo: 1e4, tolerancia: null },
  { id: 'Verde', nombre: 'Verde', hex: '#2f9a4a', tinta: '#fff', digito: 5, multiplo: 1e5, tolerancia: '±0,5%' },
  { id: 'Azul', nombre: 'Azul', hex: '#2766c9', tinta: '#fff', digito: 6, multiplo: 1e6, tolerancia: null },
  { id: 'Violeta', nombre: 'Violeta', hex: '#8a3dc4', tinta: '#fff', digito: 7, multiplo: 1e7, tolerancia: null },
  { id: 'Gris', nombre: 'Gris', hex: '#8d9198', tinta: '#111', digito: 8, multiplo: 1e8, tolerancia: null },
  { id: 'Blanco', nombre: 'Blanco', hex: '#f4f4f0', tinta: '#111', digito: 9, multiplo: 1e9, tolerancia: null },
  { id: 'Dorado', nombre: 'Dorado', hex: '#c9a23a', tinta: '#1a1206', digito: null, multiplo: 0.1, tolerancia: null },
  { id: 'Plateado', nombre: 'Plateado', hex: '#b9bec6', tinta: '#111', digito: null, multiplo: 0.01, tolerancia: null },
];

export const color = (id: ColorId) => COLORES.find((c) => c.id === id)!;
export const colorDeDigito = (d: number) => COLORES[d];
