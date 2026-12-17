import { useEffect, useLayoutEffect, useState } from 'react';
import { toque } from '../util';

export interface PasoTut {
  /** Valor de data-tut del elemento a señalar. Sin él, la tarjeta sale al centro. */
  en?: string;
  titulo: string;
  texto: string;
}

/** Busca el elemento visible con ese data-tut (en PC y celu puede haber uno distinto). */
function buscar(en?: string) {
  if (!en) return null;
  const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-tut="${en}"]`));
  return els.find((e) => e.getClientRects().length > 0 && e.offsetParent !== null) ?? els[0] ?? null;
}

/**
 * Tutorial guiado: oscurece la pantalla, ilumina una parte y explica qué hace.
 * Se maneja con los botones, con las flechas del teclado o con Escape para salir.
 */
export function Tutorial({ pasos, onFin }: { pasos: PasoTut[]; onFin: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vw, setVw] = useState(() => [innerWidth, innerHeight]);
  const p = pasos[i];
  const ultimo = i === pasos.length - 1;

  useLayoutEffect(() => {
    const el = buscar(p.en);
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const medir = () => {
      setRect(el.getBoundingClientRect());
      setVw([innerWidth, innerHeight]);
    };
    medir();
    const t1 = setTimeout(medir, 200);
    const t2 = setTimeout(medir, 500);
    addEventListener('resize', medir);
    addEventListener('scroll', medir, true);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      removeEventListener('resize', medir);
      removeEventListener('scroll', medir, true);
    };
  }, [p.en, i]);

  const ir = (d: number) => {
    toque();
    const n = i + d;
    if (n < 0) return;
    if (n >= pasos.length) onFin();
    else setI(n);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFin();
      else if (e.key === 'ArrowRight') ir(1);
      else if (e.key === 'ArrowLeft') ir(-1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  });

  // Tarjeta debajo del elemento si entra; si no, arriba; sin elemento, al centro.
  const [W, H] = vw;
  const ancho = Math.min(360, W - 24);
  const M = 10;
  let estilo: React.CSSProperties;
  if (!rect) {
    estilo = { left: (W - ancho) / 2, top: '50%', transform: 'translateY(-50%)', width: ancho };
  } else {
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - ancho / 2), W - ancho - 12);
    const abajo = H - rect.bottom;
    estilo =
      abajo > 210 || abajo > rect.top
        ? { left, top: Math.min(rect.bottom + M + 4, H - 200), width: ancho }
        : { left, bottom: Math.min(H - rect.top + M + 4, H - 200), width: ancho };
  }

  return (
    <div className="tut" role="dialog" aria-modal="true" aria-labelledby="tut-tit">
      {rect ? (
        <div
          className="tut-luz"
          style={{ left: rect.left - M, top: rect.top - M, width: rect.width + M * 2, height: rect.height + M * 2 }}
        />
      ) : (
        <div className="tut-fondo" />
      )}
      <div className="tut-card" style={estilo} key={i}>
        <div className="tut-cab">
          <span className="tut-num">
            {i + 1}/{pasos.length}
          </span>
          <button type="button" className="tut-saltar" onClick={onFin}>
            Saltar
          </button>
        </div>
        <h2 id="tut-tit">{p.titulo}</h2>
        <p>{p.texto}</p>
        <div className="tut-pie">
          <div className="tut-puntos" aria-hidden="true">
            {pasos.map((_, k) => (
              <i key={k} className={k === i ? 'on' : ''} />
            ))}
          </div>
          {i > 0 && (
            <button type="button" className="btn ghost tut-b" onClick={() => ir(-1)}>
              Atrás
            </button>
          )}
          <button type="button" className="btn pri tut-b" onClick={() => ir(1)} autoFocus>
            {ultimo ? 'Listo' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
