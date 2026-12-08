import { TENSIONES, TOLERANCIAS, COLORES, color, colorDeDigito, type ColorId } from './datos';

/* ---------- formato ---------- */
const fmt = (n: number, dec: number) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: dec }).format(n);

export type Sistema = 'cap' | 'res';
/** Unidades de cada sistema: capacitores en pF/nF/µF, resistencias en Ω/kΩ/MΩ. */
export const UNIDADES: Record<Sistema, [string, string, string]> = {
  cap: ['pF', 'nF', 'µF'],
  res: ['Ω', 'kΩ', 'MΩ'],
};

export interface Unidades {
  /** El valor en la unidad base, ×10⁻³ y ×10⁻⁶. */
  v: [string, string, string];
  /** Índice de la unidad más cómoda para leer el valor. */
  mejor: 0 | 1 | 2;
}

export function enUnidades(base: number): Unidades {
  return {
    v: [fmt(base, 2), fmt(base / 1e3, 3), fmt(base / 1e6, 6)],
    mejor: base < 1e3 ? 0 : base < 1e6 ? 1 : 2,
  };
}

/* ---------- código impreso → valor (Calculadora!B5..B12) ---------- */
export type ModoTension = 'auto' | 'si' | 'no';

export interface Parte {
  texto: string;
  que: string;
  valor: string;
  ok: boolean;
}

export interface LecturaCodigo {
  conTension: boolean;
  partes: Parte[];
  pf: number | null;
  tension: number | null;
  tolerancia: string | null;
  error: string | null;
}

const limpiar = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, '');

/** ¿Empieza con un prefijo de tensión conocido? (en el Excel lo marcaba la casilla A5) */
export const tienePrefijo = (codigo: string) => limpiar(codigo).slice(0, 2) in TENSIONES && limpiar(codigo).length >= 5;

export function leerCodigo(entrada: string, modo: ModoTension): LecturaCodigo {
  const c = limpiar(entrada);
  const conTension = modo === 'si' || (modo === 'auto' && tienePrefijo(c));
  const o = conTension ? 2 : 0;
  const partes: Parte[] = [];
  const r: LecturaCodigo = { conTension, partes, pf: null, tension: null, tolerancia: null, error: null };
  if (!c) return r;

  if (conTension) {
    const t = c.slice(0, 2);
    const v = TENSIONES[t];
    r.tension = v ?? null;
    partes.push({ texto: t, que: 'Tensión', valor: v ? `${fmt(v, 0)} V` : 'desconocida', ok: !!v });
  }

  const dig = c.slice(o, o + 2); // MID(B5, 1|3, 2)
  const mul = c.slice(o + 2, o + 3); // MID(B5, 3|5, 1)
  const tol = c.slice(o + 3, o + 4); // MID(B5, 4|6, 1)

  if (dig) {
    const ok = /^\d{2}$/.test(dig);
    partes.push({ texto: dig, que: 'Cifras', valor: ok ? dig : 'deben ser 2 números', ok });
  }
  if (mul) {
    const ok = /^\d$/.test(mul);
    partes.push({ texto: mul, que: 'Multiplicador', valor: ok ? `×${fmt(10 ** +mul, 0)}` : 'debe ser un número', ok });
  }
  if (tol) {
    const t = TOLERANCIAS[tol];
    r.tolerancia = t ?? null;
    partes.push({ texto: tol, que: 'Tolerancia', valor: t ?? 'letra desconocida', ok: !!t });
  }
  const resto = c.slice(o + 4);
  if (resto) partes.push({ texto: resto, que: 'Sobra', valor: 'no se usa', ok: false });

  if (/^\d{2}$/.test(dig) && /^\d$/.test(mul)) r.pf = +dig * 10 ** +mul; // =D5*POWER(10,C5)
  else if (dig.length === 2 && !mul) r.error = 'Falta el multiplicador (3.ª cifra).';
  else if (dig.length < 2) r.error = 'Escribí al menos 3 caracteres, por ejemplo 104.';
  else r.error = 'El código no se puede leer.';
  return r;
}

/* ---------- resistencia: colores → Ω (Calculadora!H5..H20) ---------- */
export interface Bandas {
  b1: ColorId;
  b2: ColorId;
  mult: ColorId;
  tol: ColorId | null;
}

export function valorDeBandas(b: Bandas) {
  // en Ω
  const d1 = color(b.b1).digito ?? 0;
  const d2 = color(b.b2).digito ?? 0;
  const ohm = (d1 * 10 + d2) * color(b.mult).multiplo; // =(N5*10+N7)*N9
  const tolerancia = b.tol ? color(b.tol).tolerancia : null;
  return { ohm: Math.round(ohm * 100) / 100, tolerancia };
}

/* ---------- resistencia: Ω → colores (Calculadora!R5..R19) ---------- */
export function bandasDeValor(ohm: number) {
  const v = Math.max(0, Math.floor(ohm));
  let d1 = 0;
  let d2 = 0;
  let exp = 0;
  if (v >= 10) {
    const s = String(v);
    d1 = +s[0];
    d2 = +s[1];
    exp = s.length - 2;
  } else {
    d2 = v;
  }
  const exacto = (d1 * 10 + d2) * 10 ** exp === v;
  const multCol = COLORES.find((c) => c.multiplo === 10 ** exp) ?? COLORES[9];
  return {
    b1: colorDeDigito(d1).id,
    b2: colorDeDigito(d2).id,
    mult: multCol.id,
    exacto,
    redondeado: (d1 * 10 + d2) * 10 ** exp,
  };
}
