import { useRef } from 'react';
import { SERIES } from '../../datos';
import { fmt, rango } from '../../logica';
import { leerSmd, limpiarSmd, MULT_EIA96 } from '../../taller';
import { useGuardado, toque } from '../../util';
import { ChipSmd, colorParte } from '../../components/Dibujos';
import { Resultado } from '../../components/Resultado';

const EJEMPLOS = ['103', '472', '4R7', '1002', 'R010', '01C', '68X', '0'];

export function Smd() {
  const [cod, setCod] = useGuardado('smd', '103');
  const inp = useRef<HTMLInputElement>(null);
  const r = leerSmd(cod);

  return (
    <div className="dos">
      <div className="col">
        <div className="lienzo">
          <ChipSmd texto={cod} partes={r.partes} />
        </div>
        <label className="campo">
          <span className="etq">Código de la resistencia</span>
          <div className="campo-fila">
            <input
              ref={inp}
              className="cod-in"
              value={cod}
              onChange={(e) => setCod(limpiarSmd(e.target.value))}
              placeholder="ej. 103"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              onKeyDown={(e) => e.key === 'Enter' && inp.current?.blur()}
            />
            {cod && (
              <button type="button" className="btn ghost borrar" onClick={() => { setCod(''); inp.current?.focus(); }} aria-label="Borrar código">
                ✕
              </button>
            )}
          </div>
        </label>
        {r.partes.length > 0 && (
          <div className="partes">
            {r.partes.map((p, i) => (
              <div key={i} className={'parte' + (p.ok ? '' : ' mal')} style={{ '--pc': colorParte(p) } as React.CSSProperties}>
                <span className="parte-txt">{p.texto}</span>
                <span className="parte-que">{p.que}</span>
                <span className="parte-val">{p.valor}</span>
              </div>
            ))}
          </div>
        )}
        {r.error && <p className="aviso">{r.error}</p>}
      </div>

      <div className="col col-res">
        <Resultado
          sistema="res"
          valor={r.ohm}
          extra={[
            { k: 'Sistema', v: r.sistema },
            { k: 'Tolerancia usual', v: r.tolerancia },
            ...(r.ohm && r.tolerancia ? [{ k: 'Midiendo tiene que dar', v: rango(r.ohm, r.tolerancia, 'res'), ancho: true }] : []),
          ]}
        />
        <div>
          <span className="etq">Ejemplos</span>
          <div className="chips">
            {EJEMPLOS.map((c) => (
              <button key={c} type="button" className="chip" onClick={() => { toque(); setCod(c); }}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <details className="ayuda">
          <summary>¿Cómo se lee una SMD?</summary>
          <p>
            <b>3 cifras</b>: dos números y cuántos ceros (<b>103</b> = 10 kΩ). <b>4 cifras</b>: tres números y cuántos ceros (<b>1002</b> = 10
            kΩ, ±1%). La <b>R</b> hace de coma (<b>4R7</b> = 4,7 Ω). <b>Dos números y una letra</b> es EIA-96: el número busca en la tabla y la
            letra multiplica (<b>01C</b> = 100 × 100 = 10 kΩ).
          </p>
          <p>
            Los capacitores SMD casi nunca vienen marcados: hay que medirlos.
          </p>
          <div className="eia-mult">
            {Object.entries(MULT_EIA96).map(([k, v]) => (
              <span key={k}><b>{k}</b> ×{fmt(v, 3)}</span>
            ))}
          </div>
          <div className="eia">
            {SERIES.E96.map((v, i) => (
              <span key={v}><b>{String(i + 1).padStart(2, '0')}</b> {v}</span>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
