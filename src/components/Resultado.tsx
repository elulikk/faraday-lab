import { useState } from 'react';
import { enUnidades, UNIDADES, type Sistema } from '../logica';
import { toque } from '../util';

/**
 * Valor en sus tres unidades (pF/nF/µF o Ω/kΩ/MΩ), con la más cómoda destacada.
 * Tocar una fila copia el valor.
 */
export function Resultado({
  valor,
  sistema,
  extra,
}: {
  valor: number | null;
  sistema: Sistema;
  extra?: { k: string; v: string | null; ancho?: boolean }[];
}) {
  const [copiado, setCopiado] = useState<number | null>(null);
  const u = valor === null ? null : enUnidades(valor);
  const sim = UNIDADES[sistema];

  const copiar = (i: number) => {
    if (!u) return;
    navigator.clipboard?.writeText(`${u.v[i]} ${sim[i]}`).then(
      () => {
        toque(12);
        setCopiado(i);
        setTimeout(() => setCopiado((c) => (c === i ? null : c)), 1200);
      },
      () => {},
    );
  };

  return (
    <section className="res" aria-live="polite" data-tut="res">
      <span className="etq">Resultado {u && <small>· tocá para copiar</small>}</span>
      <div className="res-uni">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            type="button"
            className={'res-fila' + (u?.mejor === i ? ' on' : '')}
            onClick={() => copiar(i)}
            disabled={!u}
            aria-label={u ? `${u.v[i]} ${sim[i]}, tocá para copiar` : undefined}
          >
            <span className="res-num">{u ? u.v[i] : '—'}</span>
            <span className="res-u">{sim[i]}</span>
            {copiado === i && <span className="res-ok">Copiado</span>}
          </button>
        ))}
      </div>
      {extra && extra.length > 0 && (
        <dl className="res-extra">
          {extra.map((e) => (
            <div key={e.k} className={e.ancho ? 'ancho' : undefined}>
              <dt>{e.k}</dt>
              <dd>{e.v ?? '—'}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
