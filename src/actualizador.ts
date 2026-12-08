/**
 * Actualizador (estilo ERIK): busca versión nueva sola, la baja aparte mientras la app sigue andando,
 * y recién al final recarga. Si algo falla antes, queda la versión actual.
 *
 * De dónde sale: ./version.json, que publica cada build (vite.config.ts) con la versión, el id de build
 * y las novedades. Se busca al abrir, cada 3 horas y al volver a la app (como mucho cada 10 minutos).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Version } from './novedades';

declare const __BUILD__: string;

export interface Publicada {
  v: string;
  build: string;
  novedades: Version[];
}

export type Estado =
  | { fase: 'quieto' }
  | { fase: 'buscando' }
  | { fase: 'al-dia'; cuando: number }
  | { fase: 'hay'; nueva: Publicada }
  | { fase: 'bajando'; nueva: Publicada; progreso: number; paso: string }
  | { fase: 'error'; nueva: Publicada | null; msg: string };

const CADA = 3 * 60 * 60 * 1000;
const MIN_ENTRE = 10 * 60 * 1000;
const EN_DESARROLLO = import.meta.env.DEV;

async function leerPublicada(): Promise<Publicada> {
  const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as Publicada;
}

/** Baja el index.html nuevo y todo lo que carga, para que el cambio sea instantáneo y no quede a medias. */
async function prepararNueva(avisar: (p: number, paso: string) => void) {
  avisar(0.05, 'Bajando la versión nueva');
  const r = await fetch(`./?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const html = await r.text();
  const archivos = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
  if (!archivos.some((a) => a.endsWith('.js'))) throw new Error('La versión publicada está incompleta.');
  let hechos = 0;
  await Promise.all(
    archivos.map(async (a) => {
      const x = await fetch(a, { cache: 'reload' });
      if (!x.ok) throw new Error(`No se pudo bajar ${a}`);
      await x.blob();
      hechos++;
      avisar(0.1 + 0.8 * (hechos / archivos.length), 'Bajando la versión nueva');
    }),
  );
  avisar(0.95, 'Revisando que esté completa');
}

export function useActualizador() {
  const [estado, setEstado] = useState<Estado>({ fase: 'quieto' });
  const ultima = useRef(0);
  const ocupado = useRef(false);

  const buscar = useCallback(async (aMano = false) => {
    if (ocupado.current) return;
    if (!aMano && Date.now() - ultima.current < MIN_ENTRE) return;
    if (EN_DESARROLLO && !aMano) return;
    ocupado.current = true;
    ultima.current = Date.now();
    if (aMano) setEstado({ fase: 'buscando' });
    try {
      const p = await leerPublicada();
      if (p.build && p.build !== __BUILD__) setEstado({ fase: 'hay', nueva: p });
      else setEstado({ fase: 'al-dia', cuando: Date.now() });
    } catch (e) {
      // Sin internet o sin version.json: en segundo plano no molesta; si lo pidió, se avisa.
      if (aMano) setEstado({ fase: 'error', nueva: null, msg: EN_DESARROLLO ? 'En modo desarrollo no hay version.json.' : 'No se pudo buscar (¿sin internet?).' });
      else setEstado((s) => (s.fase === 'buscando' ? { fase: 'quieto' } : s));
    } finally {
      ocupado.current = false;
    }
  }, []);

  useEffect(() => {
    const t0 = setTimeout(() => buscar(), 8000);
    const t = setInterval(() => buscar(), CADA);
    const vis = () => document.visibilityState === 'visible' && buscar();
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [buscar]);

  const actualizar = useCallback(async () => {
    if (estado.fase !== 'hay' && estado.fase !== 'error') return;
    const nueva = estado.nueva;
    if (!nueva) return buscar(true);
    try {
      await prepararNueva((progreso, paso) => setEstado({ fase: 'bajando', nueva, progreso, paso }));
      setEstado({ fase: 'bajando', nueva, progreso: 1, paso: 'Reiniciando' });
      setTimeout(() => location.reload(), 350);
    } catch (e) {
      setEstado({ fase: 'error', nueva, msg: `No se pudo actualizar: sigue la versión actual. (${(e as Error).message})` });
    }
  }, [estado, buscar]);

  const posponer = useCallback(() => setEstado({ fase: 'quieto' }), []);

  return { estado, buscar, actualizar, posponer };
}
