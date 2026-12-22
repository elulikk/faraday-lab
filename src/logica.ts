import { TENSIONES, TOLERANCIAS, COLORES, SERIES, color, colorDeDigito, type ColorId, type Serie } from './datos';

/* ---------- formato ---------- */
export const fmt = (n: number, dec: number) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: dec }).format(n);

/** Sin perder cifras en los valores chicos (4,7 pF = 0,0047 nF) ni mostrar ruido de coma flotante. */
const fmtExacto = (n: number) => fmt(+n.toPrecision(10), 12);

/** Con pocas cifras significativas, para valores calculados. */
export const fmtSig = (n: number, cifras = 4) => fmt(+n.toPrecision(cifras), 12);

/** Multiplicador corto: ×10k, ×1M… */
export function fmtMult(m: number) {
  if (m >= 1e9) return `${m / 1e9}G`;
  if (m >= 1e6) return `${m / 1e6}M`;
  if (m >= 1e3) return `${m / 1e3}k`;
  return fmt(m, 2);
}

const SUFIJOS: Record<string, number> = { R: 1, 'Ω': 1, K: 1e3, M: 1e6, G: 1e9 };

/** Número escrito a mano: vale coma o punto decimal. «4.700» (tres cifras justas) es 4700, como se escribe acá. */
export function leerNumero(s: string): number | null {
  let t = s.replace(/\s/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : null;
}

/** Valor de resistencia escrito a mano. Con letra (4k7, 10k, 4R7, 2,2M) la unidad elegida no cuenta. */
export function leerOhm(s: string, factor: number): number | null {
  const m = /^([\d.,]*)([RΩKMG])(\d*)[ΩO]?$/.exec(s.toUpperCase().replace(/\s/g, '').replace(/OHMS?$/, 'Ω'));
  if (m && (m[1] || m[3])) {
    const n = m[3] ? leerNumero(`${m[1] || '0'},${m[3]}`) : leerNumero(m[1]);
    return n === null ? null : n * SUFIJOS[m[2]];
  }
  const n = leerNumero(s);
  return n === null ? null : n * factor;
}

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
    v: [fmtExacto(base), fmtExacto(base / 1e3), fmtExacto(base / 1e6)],
    mejor: base < 1e3 ? 0 : base < 1e6 ? 1 : 2,
  };
}

/** Valor en su unidad más cómoda, ej. «4,7 kΩ». */
export function corto(base: number, sistema: Sistema) {
  const u = enUnidades(+base.toPrecision(4));
  return `${u.v[u.mejor]} ${UNIDADES[sistema][u.mejor]}`;
}

/** Entre qué valores tiene que dar el tester para una tolerancia escrita («±5%», «±0,5 pF», «−20% +80%»). */
export function rango(base: number, tol: string | null, sistema: Sistema): string | null {
  if (!tol || !base) return null;
  const n = (x: string) => parseFloat(x.replace(',', '.'));
  let min: number;
  let max: number;
  const sim = /^±([\d,]+)(%| pF)$/.exec(tol);
  const asim = /^−(\d+)% \+(\d+)%$/.exec(tol);
  if (sim) {
    const d = sim[2] === '%' ? (base * n(sim[1])) / 100 : n(sim[1]);
    min = Math.max(0, base - d);
    max = base + d;
  } else if (asim) {
    min = base * (1 - n(asim[1]) / 100);
    max = base * (1 + n(asim[2]) / 100);
  } else return null;
  // Los dos extremos en la misma unidad, la del valor nominal.
  const i = enUnidades(base).mejor;
  const f = 10 ** (3 * i);
  return `${fmtSig(min / f, 5)} – ${fmtSig(max / f, 5)} ${UNIDADES[sistema][i]}`;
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

const limpiar = (s: string) => s.toUpperCase().replace(/,/g, '.').replace(/[^0-9A-Z.]/g, '');

/** ¿Empieza con un prefijo de tensión conocido? (en el Excel lo marcaba la casilla A5) */
export const tienePrefijo = (codigo: string) => limpiar(codigo).slice(0, 2) in TENSIONES && limpiar(codigo).length >= 5;

/** Valores escritos sin multiplicador: 4R7, 4n7, 100n, .47, 22. Devuelve el texto leído y los pF. */
function valorDirecto(c: string): { texto: string; pf: number } | null {
  let m = /^(\d*)R(\d+)/.exec(c) ?? /^(\d*)N(\d+)/.exec(c); // la letra hace de coma
  if (m) return { texto: m[0], pf: parseFloat(`${m[1] || 0}.${m[2]}`) * (m[0].includes('N') ? 1e3 : 1) };
  m = /^(\d{1,2}|\d{2}0)N/.exec(c); // 47n, 100n (104N sigue siendo código con tolerancia N)
  if (m) return { texto: m[0], pf: +m[1] * 1e3 };
  m = /^\d*\.\d+/.exec(c); // menor a 1 va en µF (.47); si no, en pF
  if (m) return { texto: m[0], pf: parseFloat(m[0]) * (parseFloat(m[0]) < 1 ? 1e6 : 1) };
  m = /^\d{1,2}(?=[A-Z]|$)/.exec(c); // 22 = 22 pF
  if (m) return { texto: m[0], pf: +m[0] };
  return null;
}

/** La 3.ª cifra: cuántos ceros; 8 y 9 son ×0,01 y ×0,1 (479 = 4,7 pF). */
const multCap = (d: number) => (d === 8 ? 0.01 : d === 9 ? 0.1 : 10 ** d);

export function leerCodigo(entrada: string, modo: ModoTension): LecturaCodigo {
  const c = limpiar(entrada);
  const conTension = modo === 'si' || (modo === 'auto' && tienePrefijo(c));
  const partes: Parte[] = [];
  const r: LecturaCodigo = { conTension, partes, pf: null, tension: null, tolerancia: null, error: null };
  if (!c) return r;

  if (conTension) {
    const t = c.slice(0, 2);
    const v = TENSIONES[t];
    r.tension = v ?? null;
    partes.push({ texto: t, que: 'Tensión', valor: v ? `${fmt(v, 1)} V` : 'desconocida', ok: !!v });
  }

  let resto = c.slice(conTension ? 2 : 0);
  const directo = valorDirecto(resto);
  if (directo) {
    r.pf = +directo.pf.toPrecision(10);
    partes.push({ texto: directo.texto, que: 'Valor', valor: corto(r.pf, 'cap'), ok: true });
    resto = resto.slice(directo.texto.length);
  } else {
    const dig = resto.slice(0, 2); // MID(B5, 1|3, 2)
    const mul = resto.slice(2, 3); // MID(B5, 3|5, 1)
    const okDig = /^\d{2}$/.test(dig);
    const okMul = /^\d$/.test(mul);
    if (dig) partes.push({ texto: dig, que: 'Cifras', valor: okDig ? dig : 'deben ser 2 números', ok: okDig });
    if (mul) {
      partes.push({ texto: mul, que: 'Multiplicador', valor: okMul ? `×${fmt(multCap(+mul), 2)}` : 'debe ser un número', ok: okMul });
    }
    if (okDig && okMul) r.pf = +(+dig * multCap(+mul)).toPrecision(10); // =D5*POWER(10,C5)
    else if (resto.length < 3) r.error = 'Escribí el código completo, por ejemplo 104.';
    else r.error = 'El código no se puede leer.';
    resto = resto.slice(3);
  }

  const tol = resto.slice(0, 1); // MID(B5, 4|6, 1)
  if (tol && /[A-Z]/.test(tol)) {
    const t = TOLERANCIAS[tol];
    r.tolerancia = t ?? null;
    partes.push({ texto: tol, que: 'Tolerancia', valor: t ?? 'letra desconocida', ok: !!t });
    resto = resto.slice(1);
    // Tensión escrita al final: 104K100, 473J400V, 102K2KV
    const v = /^(\d+)(K?V)?$/.exec(resto);
    if (v && !conTension) {
      r.tension = +v[1] * (v[2] === 'KV' ? 1e3 : 1);
      partes.push({ texto: resto, que: 'Tensión', valor: `${fmt(r.tension, 0)} V`, ok: true });
      resto = '';
    }
  }
  if (resto) partes.push({ texto: resto, que: 'Sobra', valor: 'no se usa', ok: false });
  return r;
}

/* ---------- resistencia: colores → Ω (Calculadora!H5..H20) ---------- */
export interface Bandas {
  b1: ColorId;
  b2: ColorId;
  /** 3.ª cifra, solo en resistencias de 5 bandas. */
  b3?: ColorId;
  mult: ColorId;
  tol: ColorId | null;
}
export type NumBandas = 4 | 5;

export function valorDeBandas(b: Bandas, n: NumBandas = 4) {
  // en Ω
  const d = (id?: ColorId) => (id ? color(id).digito ?? 0 : 0);
  const cifras = n === 5 ? d(b.b1) * 100 + d(b.b2) * 10 + d(b.b3) : d(b.b1) * 10 + d(b.b2);
  const ohm = cifras * color(b.mult).multiplo; // =(N5*10+N7)*N9
  const tolerancia = b.tol ? color(b.tol).tolerancia : '±20%'; // sin 4.ª banda es ±20%
  return { ohm: Math.round(ohm * 100) / 100, tolerancia };
}

const colorDeExp = (exp: number): ColorId | null =>
  COLORES.find((c) => Math.round(Math.log10(c.multiplo)) === exp)?.id ?? null;

/** Pasa de 4 a 5 bandas (o al revés) conservando el valor, o el más cercano que se pueda pintar. */
export function cambiarBandas(b: Bandas, a: NumBandas): Bandas {
  const r = bandasDeValor(valorDeBandas(b, a === 5 ? 4 : 5).ohm, a);
  const [b1, b2, b3] = r.digitos;
  return { b1, b2, b3, mult: r.mult, tol: a === 5 ? b.tol ?? 'Marron' : b.tol };
}

/* ---------- resistencia: Ω → colores (Calculadora!R5..R19) ---------- */
/** Las bandas que más se acercan a `ohm`, con 2 cifras (4 bandas) o 3 (5 bandas). */
export function bandasDeValor(ohm: number, n: NumBandas = 4) {
  const cifras = n - 2;
  let exp = 0;
  let d = 0;
  if (ohm > 0) {
    const [m, e] = ohm.toExponential(cifras - 1).split('e');
    d = +m.replace('.', '');
    exp = +e - (cifras - 1);
    if (exp < -2) {
      exp = -2; // plateado ×0,01 es lo más chico
      d = Math.round(ohm * 100);
    }
  }
  const redondeado = Math.round(d * 10 ** exp * 100) / 100;
  return {
    digitos: String(d).padStart(cifras, '0').split('').map((x) => colorDeDigito(+x).id),
    mult: colorDeExp(exp) ?? COLORES[9].id,
    exacto: Math.abs(redondeado - ohm) <= ohm * 1e-9,
    redondeado,
  };
}

/* ---------- valores comerciales ---------- */
/** El valor de la serie más cercano (en proporción) y cuánto se aparta, en %. */
export function comercial(v: number, serie: Serie) {
  if (!(v > 0) || !isFinite(v)) return null;
  const dec = Math.floor(Math.log10(v)) - 2;
  let mejor = 0;
  for (const e of [dec, dec + 1]) {
    for (const s of SERIES[serie]) {
      const x = +(s * 10 ** e).toPrecision(3);
      if (!mejor || Math.abs(Math.log(x / v)) < Math.abs(Math.log(mejor / v))) mejor = x;
    }
  }
  return { valor: mejor, desvio: (mejor / v - 1) * 100 };
}
