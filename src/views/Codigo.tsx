import { useEffect, useRef } from 'react';
import { leerCodigo, rango, type ModoTension } from '../logica';
import { useGuardado, toque } from '../util';
import { CapDisco, colorParte } from '../components/Dibujos';
import { Resultado } from '../components/Resultado';
import { TENSIONES, TOLERANCIAS } from '../datos';

const EJEMPLOS = ['104K', '473J', '2A104J', '1H222K', 'GY112J', '220M'];

export function Codigo() {
  const [cod, setCod] = useGuardado('codigo', 'GY112J');
  const [modo, setModo] = useGuardado<ModoTension>('modoTension', 'auto');
  const [hist, setHist] = useGuardado<string[]>('historial', []);
  const r = leerCodigo(cod, modo);
  const inp = useRef<HTMLInputElement>(null);

  // Guarda en el historial los códigos válidos, un rato después de dejar de escribir.
  useEffect(() => {
    const c = cod.toUpperCase().trim();
    if (r.pf === null || c.length < 3) return;
    const t = setTimeout(() => setHist((h) => [c, ...h.filter((x) => x !== c)].slice(0, 8)), 1500);
    return () => clearTimeout(t);
  }, [cod, r.pf, setHist]);

  const poner = (c: string) => {
    toque();
    setCod(c);
  };

  return (
    <div className="pag dos">
      <div className="col">
      <div className="lienzo">
        <CapDisco texto={r.partes.map((p) => p.texto).join('') || cod.toUpperCase()} partes={r.partes} />
      </div>

      <label className="campo" data-tut="cod-in">
        <span className="etq">Código impreso</span>
        <div className="campo-fila">
          <input
            ref={inp}
            className="cod-in"
            value={cod}
            onChange={(e) => setCod(e.target.value.toUpperCase().slice(0, 10))}
            placeholder="ej. 104K"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            onKeyDown={(e) => e.key === 'Enter' && inp.current?.blur()}
            aria-describedby="cod-ayuda"
          />
          {cod && (
            <button type="button" className="btn ghost borrar" onClick={() => { setCod(''); inp.current?.focus(); }} aria-label="Borrar código">
              ✕
            </button>
          )}
        </div>
      </label>

      <div className="fila-ent">
        <span className="etq">Prefijo de tensión <small>(1H, 2A, GY…)</small></span>
        <div className="seg" role="radiogroup" aria-label="Prefijo de tensión">
          {(['auto', 'si', 'no'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={modo === m}
              className={modo === m ? 'on' : ''}
              onClick={() => { toque(); setModo(m); }}
            >
              {m === 'auto' ? 'Auto' : m === 'si' ? 'Sí' : 'No'}
            </button>
          ))}
        </div>
      </div>

      {r.partes.length > 0 && (
        <div className="partes" data-tut="partes">
          {r.partes.map((p, i) => (
            <div key={i} className={'parte' + (p.ok ? '' : ' mal')} style={{ '--pc': colorParte(p) } as React.CSSProperties}>
              <span className="parte-txt">{p.texto}</span>
              <span className="parte-que">{p.que}</span>
              <span className="parte-val">{p.valor}</span>
            </div>
          ))}
        </div>
      )}
      {r.error && cod && <p className="aviso">{r.error}</p>}
      </div>

      <div className="col col-res">

      <Resultado
        sistema="cap"
        valor={r.pf}
        extra={[
          { k: 'Tensión máx.', v: r.tension ? `${r.tension.toLocaleString('es-AR')} V` : r.conTension ? 'desconocida' : 'no figura' },
          { k: 'Tolerancia', v: r.tolerancia },
          ...(r.pf !== null && r.tolerancia ? [{ k: 'Midiendo tiene que dar', v: rango(r.pf, r.tolerancia, 'cap'), ancho: true }] : []),
        ]}
      />

      <div id="cod-ayuda" data-tut="recientes">
        <span className="etq">{hist.length ? 'Recientes' : 'Ejemplos'}</span>
        <div className="chips">
          {(hist.length ? hist : EJEMPLOS).map((c) => (
            <button key={c} type="button" className="chip" onClick={() => poner(c)}>
              {c}
            </button>
          ))}
          {hist.length > 0 && (
            <button type="button" className="chip ghost" onClick={() => setHist([])}>
              Limpiar
            </button>
          )}
        </div>
      </div>

      <details className="ayuda">
        <summary>¿Cómo se lee el código?</summary>
        <p>
          <b>[tensión]</b> <b>2 cifras</b> <b>multiplicador</b> <b>[tolerancia]</b>. El valor sale en picofaradios: cifras × 10
          <sup>multiplicador</sup>. Ej.: <b>104K</b> = 10 × 10⁴ pF = 100 nF, ±10%.
        </p>
        <p>
          Otras formas de marcarlo: <b>4R7</b> = 4,7 pF, <b>4n7</b> = 4,7 nF, <b>.47</b> = 0,47 µF y <b>22</b> = 22 pF. Si la 3.ª cifra es
          <b> 9</b> multiplica por 0,1 y si es <b>8</b> por 0,01 (<b>479</b> = 4,7 pF). La tensión también puede ir al final: <b>104K100</b>.
        </p>
        <div className="tablas">
          <table>
            <thead><tr><th>Prefijo</th><th>Tensión</th></tr></thead>
            <tbody>
              {Object.entries(TENSIONES).map(([k, v]) => (
                <tr key={k}><td>{k}</td><td>{v.toLocaleString('es-AR')} V</td></tr>
              ))}
            </tbody>
          </table>
          <table>
            <thead><tr><th>Letra</th><th>Tolerancia</th></tr></thead>
            <tbody>
              {Object.entries(TOLERANCIAS).map(([k, v]) => (
                <tr key={k}><td>{k}</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      </div>
    </div>
  );
}
