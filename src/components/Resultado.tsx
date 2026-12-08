import { useState } from 'react';
import { enUnidades, SIMBOLO } from '../logica';
import { toque } from '../util';

/** Valor en pF / nF / µF, con la unidad más cómoda destacada. Tocar una fila copia el valor. */
export function Resultado({ pf, extra }: { pf: number | null; extra?: { k: string; v: string | null }[] }) {
  const [copiado, setCopiado] = useState<string | null>(null);
  const u = pf === null ? null : enUnidades(pf);

  const copiar = (clave: keyof typeof SIMBOLO) => {
    if (!u) return;
    const txt = `${u[clave]} ${SIMBOLO[clave]}`;
    navigator.clipboard?.writeText(txt).then(
      () => {
        toque(12);
        setCopiado(clave);
        setTimeout(() => setCopiado((c) => (c === clave ? null : c)), 1200);
      },
      () => {},
    );
  };

  return (
    <section className="res" aria-live="polite">
      <div className="res-uni">
        {(['pF', 'nF', 'uF'] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={'res-fila' + (u?.mejor === k ? ' on' : '')}
            onClick={() => copiar(k)}
            disabled={!u}
            aria-label={u ? `${u[k]} ${SIMBOLO[k]}, tocá para copiar` : undefined}
          >
            <span className="res-num">{u ? u[k] : '—'}</span>
            <span className="res-u">{SIMBOLO[k]}</span>
            {copiado === k && <span className="res-ok">Copiado</span>}
          </button>
        ))}
      </div>
      {extra && extra.length > 0 && (
        <dl className="res-extra">
          {extra.map((e) => (
            <div key={e.k}>
              <dt>{e.k}</dt>
              <dd>{e.v ?? '—'}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
