import { useEffect, useRef, useState } from 'react';
import { color } from '../datos';
import { bandasDeValor, enUnidades, SIMBOLO } from '../logica';
import { useGuardado, useRepetir, toque } from '../util';
import { CapBandas, CapDisco } from '../components/Dibujos';

type Uni = 'pF' | 'nF' | 'uF';
const FACTOR: Record<Uni, number> = { pF: 1, nF: 1e3, uF: 1e6 };
const MAX = 99e9; // 2 cifras × 10⁹ (blanco) es lo máximo que se puede pintar
const PASOS = [
  { v: 1, t: '1' },
  { v: 10, t: '10' },
  { v: 100, t: '100' },
  { v: 1000, t: '1k' },
  { v: 1e6, t: '1M' },
];

const aTexto = (pf: number, u: Uni) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: 6, useGrouping: false }).format(pf / FACTOR[u]);

export function Valor() {
  const [pf, setPf] = useGuardado('valorPf', 1000); // Calculadora!R19
  const [uni, setUni] = useGuardado<Uni>('valorUni', 'pF');
  const [txt, setTxt] = useState(() => aTexto(pf, uni));
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    if (!editando) setTxt(aTexto(pf, uni));
  }, [pf, uni, editando]);

  const fijar = (n: number) => setPf(Math.min(MAX, Math.max(0, Math.round(n))));
  const escribir = (s: string) => {
    setTxt(s);
    const n = parseFloat(s.replace(/\./g, '').replace(',', '.'));
    if (!isNaN(n)) fijar(n * FACTOR[uni]);
    else if (s.trim() === '') fijar(0);
  };

  const r = bandasDeValor(pf);
  const u = enUnidades(r.redondeado);

  return (
    <div className="pag">
      <CapBandas bandas={[r.b1, r.b2, r.mult, null]} />

      <div className="bandas-res">
        {[r.b1, r.b2, r.mult].map((id, i) => {
          const c = color(id);
          return (
            <div key={i} className="banda-chip" style={{ background: c.hex, color: c.tinta }}>
              <span className="banda-chip-n">{['1.ª', '2.ª', 'Mult.'][i]}</span>
              <span className="banda-chip-c">{c.nombre}</span>
            </div>
          );
        })}
      </div>

      <label className="campo">
        <span className="etq">Valor</span>
        <div className="campo-fila">
          <input
            className="val-in"
            inputMode="decimal"
            value={txt}
            onFocus={(e) => { setEditando(true); e.currentTarget.select(); }}
            onBlur={() => setEditando(false)}
            onChange={(e) => escribir(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            enterKeyHint="done"
            aria-label={`Valor en ${SIMBOLO[uni]}`}
          />
          <div className="seg" role="radiogroup" aria-label="Unidad">
            {(['pF', 'nF', 'uF'] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={uni === k} className={uni === k ? 'on' : ''} onClick={() => { toque(); setUni(k); }}>
                {SIMBOLO[k]}
              </button>
            ))}
          </div>
        </div>
      </label>

      <div className="pasos">
        <span className="etq">Sumar / restar pF · mantené apretado</span>
        <div className="pasos-grid">
          {PASOS.map((p) => (
            <Paso key={p.v} paso={p} pf={pf} fijar={fijar} />
          ))}
        </div>
      </div>

      {!r.exacto && (
        <p className="aviso">
          Con dos cifras no se puede pintar {enUnidades(pf).pF} pF exacto: los colores dan {u.pF} pF.
        </p>
      )}

      <section className="res">
        <div className="res-uni">
          {(['pF', 'nF', 'uF'] as const).map((k) => (
            <div key={k} className={'res-fila' + (u.mejor === k ? ' on' : '')}>
              <span className="res-num">{u[k]}</span>
              <span className="res-u">{SIMBOLO[k]}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="eq">
        <span className="etq">Equivale al código impreso</span>
        <CapDisco texto={r.codigo} />
      </div>
    </div>
  );
}

function Paso({ paso, pf, fijar }: { paso: { v: number; t: string }; pf: number; fijar: (n: number) => void }) {
  // Al repetir, siempre suma sobre el último valor (no sobre el del primer toque).
  const pfRef = useLatest(pf);
  const mas = useRepetir(() => fijar(pfRef.current + paso.v));
  const menos = useRepetir(() => fijar(pfRef.current - paso.v));
  return (
    <div className="paso">
      <button type="button" className="btn paso-b" aria-label={`Sumar ${paso.t} pF`} {...mas}>
        +
      </button>
      <span className="paso-t">{paso.t}</span>
      <button type="button" className="btn paso-b" aria-label={`Restar ${paso.t} pF`} {...menos}>
        −
      </button>
    </div>
  );
}

function useLatest<T>(v: T) {
  const r = useRef(v);
  r.current = v;
  return r;
}
