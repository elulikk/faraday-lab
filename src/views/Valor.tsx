import { useEffect, useRef, useState } from 'react';
import { color } from '../datos';
import { bandasDeValor, enUnidades, UNIDADES } from '../logica';
import { useGuardado, useRepetir, toque } from '../util';
import { ResBandas } from '../components/Dibujos';
import { Resultado } from '../components/Resultado';

const FACTOR = [1, 1e3, 1e6]; // Ω, kΩ, MΩ
const SIM = UNIDADES.res;
const MAX = 99e9; // 2 cifras × 10⁹ (blanco) es lo máximo que se puede pintar
const PASOS = [
  { v: 1, t: '1' },
  { v: 10, t: '10' },
  { v: 100, t: '100' },
  { v: 1000, t: '1k' },
  { v: 1e6, t: '1M' },
];

const aTexto = (ohm: number, u: number) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: 6, useGrouping: false }).format(ohm / FACTOR[u]);

export function Valor() {
  const [ohm, setOhm] = useGuardado('resOhm', 1000); // Calculadora!R19
  const [uni, setUni] = useGuardado('resUni', 0);
  const [txt, setTxt] = useState(() => aTexto(ohm, uni));
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    if (!editando) setTxt(aTexto(ohm, uni));
  }, [ohm, uni, editando]);

  const fijar = (n: number) => setOhm(Math.min(MAX, Math.max(0, Math.round(n))));
  const escribir = (s: string) => {
    setTxt(s);
    const n = parseFloat(s.replace(/\./g, '').replace(',', '.'));
    if (!isNaN(n)) fijar(n * FACTOR[uni]);
    else if (s.trim() === '') fijar(0);
  };

  const r = bandasDeValor(ohm);
  const u = enUnidades(r.redondeado);

  return (
    <div className="pag dos">
      <div className="col">
      <div className="lienzo" data-tut="res-dibujo">
        <ResBandas
          bandas={[r.b1, r.b2, r.mult, null]}
          etiquetas={[String(color(r.b1).digito), String(color(r.b2).digito), `×${fmtMult(color(r.mult).multiplo)}`, null]}
        />
      </div>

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

      </div>

      <div className="col col-res">
      <label className="campo" data-tut="val-in">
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
            aria-label={`Valor en ${SIM[uni]}`}
          />
          <div className="seg" role="radiogroup" aria-label="Unidad">
            {[0, 1, 2].map((k) => (
              <button key={k} type="button" role="radio" aria-checked={uni === k} className={uni === k ? 'on' : ''} onClick={() => { toque(); setUni(k); }}>
                {SIM[k]}
              </button>
            ))}
          </div>
        </div>
      </label>

      <div className="pasos" data-tut="pasos">
        <span className="etq">Sumar / restar ohm · mantené apretado</span>
        <div className="pasos-grid">
          {PASOS.map((p) => (
            <Paso key={p.v} paso={p} ohm={ohm} fijar={fijar} />
          ))}
        </div>
      </div>

      {!r.exacto && (
        <p className="aviso">
          Con dos cifras no se puede pintar {enUnidades(ohm).v[0]} Ω exacto: los colores dan {u.v[0]} Ω.
        </p>
      )}

      <Resultado sistema="res" valor={r.redondeado} />
      </div>
    </div>
  );
}

function Paso({ paso, ohm, fijar }: { paso: { v: number; t: string }; ohm: number; fijar: (n: number) => void }) {
  // Al repetir, siempre suma sobre el último valor (no sobre el del primer toque).
  const ref = useLatest(ohm);
  const mas = useRepetir(() => fijar(ref.current + paso.v));
  const menos = useRepetir(() => fijar(ref.current - paso.v));
  return (
    <div className="paso">
      <button type="button" className="btn paso-b" aria-label={`Sumar ${paso.t} Ω`} {...mas}>
        +
      </button>
      <span className="paso-t">{paso.t}</span>
      <button type="button" className="btn paso-b" aria-label={`Restar ${paso.t} Ω`} {...menos}>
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

function fmtMult(m: number) {
  if (m >= 1e9) return '1G';
  if (m >= 1e6) return `${m / 1e6}M`;
  if (m >= 1e3) return `${m / 1e3}k`;
  return m.toLocaleString('es-AR');
}
