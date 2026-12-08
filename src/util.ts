import { useEffect, useRef, useState } from 'react';

const PRE = 'faradaylab.';

/** useState que se recuerda entre visitas (localStorage). */
export function useGuardado<T>(clave: string, inicial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PRE + clave);
      return raw === null ? inicial : (JSON.parse(raw) as T);
    } catch {
      return inicial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(PRE + clave, JSON.stringify(v));
    } catch {
      /* sin almacenamiento: sigue andando igual */
    }
  }, [clave, v]);
  return [v, setV] as const;
}

/** Vibración corta al tocar (si el celu la soporta). */
export const toque = (ms = 8) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* nada */
  }
};

/** Pestaña actual según el #hash, así el botón atrás del celu vuelve a la anterior. */
export function useHash<T extends string>(validas: readonly T[], porDefecto: T) {
  const leer = () => {
    const h = location.hash.slice(1) as T;
    return validas.includes(h) ? h : porDefecto;
  };
  const [h, setH] = useState<T>(leer);
  useEffect(() => {
    const f = () => setH(leer());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  });
  const ir = (x: T) => {
    if (x !== h) location.hash = x;
  };
  return [h, ir] as const;
}

/**
 * Botón que repite mientras se mantiene apretado (como dejar el dedo en + o −).
 * Devuelve los handlers de puntero para el <button>.
 */
export function useRepetir(accion: () => void) {
  const a = useRef(accion);
  a.current = accion;
  const t = useRef<number>();
  const parar = () => {
    clearTimeout(t.current);
    t.current = undefined;
  };
  useEffect(() => parar, []);
  const ciclo = (espera: number) => {
    t.current = window.setTimeout(() => {
      a.current();
      toque(4);
      ciclo(Math.max(45, espera * 0.8));
    }, espera);
  };
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      a.current();
      toque();
      parar();
      ciclo(420);
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}
