/* Cuentas de la pestaña Taller: resistencias SMD, ley de Ohm y asociaciones serie/paralelo. */
import { SERIES } from './datos';
import { corto, fmt, type Parte } from './logica';

/* ---------- resistencias SMD ---------- */
export interface LecturaSmd {
  partes: Parte[];
  ohm: number | null;
  tolerancia: string | null;
  sistema: string | null;
  error: string | null;
}

/** Letra multiplicadora del código EIA-96. */
export const MULT_EIA96: Record<string, number> = {
  Z: 0.001, Y: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1e3, E: 1e4, F: 1e5,
};

export const limpiarSmd = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 5);

/** Código impreso en una resistencia SMD → Ω (103, 4702, 4R7, R010, 01C, 0). */
export function leerSmd(entrada: string): LecturaSmd {
  const c = limpiarSmd(entrada);
  const r: LecturaSmd = { partes: [], ohm: null, tolerancia: null, sistema: null, error: null };
  if (!c) return r;

  if (/^0{1,4}$/.test(c)) {
    r.ohm = 0;
    r.sistema = 'Puente (jumper)';
    r.partes.push({ texto: c, que: 'Valor', valor: 'puente de 0 Ω', ok: true });
    return r;
  }
  let m = /^(\d*)R(\d*)$/.exec(c);
  if (m && (m[1] || m[2])) {
    r.ohm = parseFloat(`${m[1] || 0}.${m[2] || 0}`);
    r.sistema = 'R = coma decimal';
    // Con 4 caracteres suele ser ±1%; con 3, ±5%.
    r.tolerancia = c.length >= 4 ? '±1%' : '±5%';
    r.partes.push({ texto: c, que: 'Valor', valor: corto(r.ohm, 'res'), ok: true });
    return r;
  }
  m = /^(\d{2,3})(\d)$/.exec(c);
  if (m) {
    r.ohm = +m[1] * 10 ** +m[2];
    r.sistema = `${c.length} cifras`;
    r.tolerancia = c.length === 4 ? '±1%' : '±5%';
    r.partes.push(
      { texto: m[1], que: 'Cifras', valor: m[1], ok: true },
      { texto: m[2], que: 'Multiplicador', valor: `×${fmt(10 ** +m[2], 0)}`, ok: true },
    );
    return r;
  }
  m = /^(\d{2})([A-Z])$/.exec(c);
  if (m) {
    const base = SERIES.E96[+m[1] - 1];
    const mult = MULT_EIA96[m[2]];
    r.partes.push(
      { texto: m[1], que: 'Cifras', valor: base ? String(base) : 'va de 01 a 96', ok: !!base },
      { texto: m[2], que: 'Multiplicador', valor: mult ? `×${fmt(mult, 3)}` : 'letra desconocida', ok: !!mult },
    );
    if (base && mult) {
      r.ohm = +(base * mult).toPrecision(6);
      r.sistema = 'EIA-96';
      r.tolerancia = '±1%';
    } else r.error = 'No es un código EIA-96 válido: son dos números (01 a 96) y una letra.';
    return r;
  }
  r.partes.push({ texto: c, que: 'Código', valor: c.length < 3 ? 'incompleto' : 'no se reconoce', ok: false });
  r.error = c.length < 3 ? 'Escribí el código completo, por ejemplo 103.' : 'El código no se puede leer.';
  return r;
}

/* ---------- ley de Ohm ---------- */
export type Magnitud = 'V' | 'I' | 'R' | 'P';
export type Circuito = Record<Magnitud, number>;

/** Con dos magnitudes conocidas saca las otras dos. null si no se puede (división por cero). */
export function leyDeOhm(d: Partial<Circuito>): Circuito | null {
  let { V, I, R } = d;
  const { P } = d;
  if (V !== undefined && I !== undefined) R = V / I;
  else if (V !== undefined && R !== undefined) I = V / R;
  else if (I !== undefined && R !== undefined) V = I * R;
  else if (P !== undefined && V !== undefined) { I = P / V; R = V / I; }
  else if (P !== undefined && I !== undefined) { V = P / I; R = V / I; }
  else if (P !== undefined && R !== undefined) { I = Math.sqrt(P / R); V = I * R; }
  else return null;
  const r = { V: V!, I: I!, R: R!, P: P ?? V! * I! };
  return Object.values(r).every(isFinite) ? r : null;
}

const POTENCIAS = [
  [0.125, '1/8 W'], [0.25, '1/4 W'], [0.5, '1/2 W'], [1, '1 W'], [2, '2 W'], [3, '3 W'], [5, '5 W'],
  [10, '10 W'], [25, '25 W'], [50, '50 W'], [100, '100 W'],
] as const;

/** Resistencia de fábrica que aguanta esa potencia con el doble de margen. */
export const potenciaRecomendada = (p: number) => POTENCIAS.find(([w]) => w >= p * 2 * (1 - 1e-9))?.[1] ?? null;

/* ---------- serie / paralelo ---------- */
export type Union = 'serie' | 'paralelo';

/** Equivalente de varios componentes: las resistencias en serie se suman; los capacitores, al revés. */
export function equivalente(vals: number[], union: Union, sistema: 'res' | 'cap') {
  if (!vals.length) return null;
  const suma = (union === 'serie') === (sistema === 'res');
  if (suma) return +vals.reduce((a, b) => a + b, 0).toPrecision(10);
  if (vals.includes(0)) return 0;
  return +(1 / vals.reduce((a, b) => a + 1 / b, 0)).toPrecision(5);
}
