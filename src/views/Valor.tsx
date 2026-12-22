import { useEffect, useRef, useState } from 'react';
import { color, type Serie } from '../datos';
import { bandasDeValor, comercial, corto, enUnidades, fmt, fmtMult, leerOhm, UNIDADES, type NumBandas } from '../logica';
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
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: 9, useGrouping: false }).format(+(ohm / FACTOR[u]).toPrecision(12));

const NSERIES: { s: Serie; tol: string }[] = [
  { s: 'E12', tol: '±10%' },
  { s: 'E24', tol: '±5%' },
  { s: 'E96', tol: '±1%' },
];

export function Valor() {
  const [ohm, setOhm] = useGuardado('resOhm', 1000); // Calculadora!R19
  const [uni, setUni] = useGuardado('resUni', 0);
  const [n, setN] = useGuardado<NumBandas>('valBandas', 4);
  const [txt, setTxt] = useState(() => aTexto(ohm, uni));
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    if (!editando) setTxt(aTexto(ohm, uni));
  }, [ohm, uni, editando]);

  const fijar = (n: number) => setOhm(Math.min(MAX, Math.max(0, Math.round(n * 100) / 100)));
  const escribir = (s: string) => {
    setTxt(s);
    const v = leerOhm(s, FACTOR[uni]);
    if (v !== null) fijar(v);
    else if (s.trim() === '') fijar(0);
  };

  const r = bandasDeValor(ohm, n);
  const bandas = [...r.digitos, r.mult];

  return (
    <div className="pag dos">
      <div className="col">
      <div className="fila-ent">
        <span className="etq">Cantidad de bandas</span>
        <div className="seg" role="radiogroup" aria-label="Cantidad de bandas">
          {([4, 5] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={n === k} className={n === k ? 'on' : ''} onClick={() => { toque(); setN(k); }}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="lienzo" data-tut="res-dibujo">
        <ResBandas
          bandas={[...bandas, null]}
          etiquetas={[...r.digitos.map((d) => String(color(d).digito)), `×${fmtMult(color(r.mult).multiplo)}`, null]}
        />
      </div>

      <div className={'bandas-res' + (n === 5 ? ' cinco' : '')}>
        {bandas.map((id, i) => {
          const c = color(id);
          return (
            <div key={i} className="banda-chip" style={{ background: c.hex, color: c.tinta }}>
              <span className="banda-chip-n">{i === bandas.length - 1 ? 'Mult.' : `${i + 1}.ª`}</span>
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
          Con {n === 5 ? 'tres' : 'dos'} cifras no se puede pintar {enUnidades(ohm).v[0]} Ω exacto: los colores dan {enUnidades(r.redondeado).v[0]} Ω.
        </p>
      )}

      <Resultado sistema="res" valor={r.redondeado} />

      {ohm > 0 && (
        <div data-tut="series">
          <span className="etq">Valor comercial más cercano <small>· tocá para usarlo</small></span>
          <div className="series">
            {NSERIES.map(({ s, tol }) => {
              const c = comercial(ohm, s)!;
              const justo = Math.abs(c.desvio) < 0.005;
              return (
                <button
                  key={s}
                  type="button"
                  className={'serie' + (justo ? ' on' : '')}
                  onClick={() => {
                    toque();
                    fijar(c.valor);
                    if (!bandasDeValor(c.valor, n).exacto) setN(5);
                  }}
                >
                  <span className="serie-n">{s} <small>{tol}</small></span>
                  <span className="serie-v">{corto(c.valor, 'res')}</span>
                  <span className="serie-d">{justo ? 'justo' : `${c.desvio > 0 ? '+' : '−'}${fmt(Math.abs(c.desvio), 2)}%`}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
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
