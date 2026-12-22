import { COLORES, color, type ColorId } from '../datos';
import { cambiarBandas, fmtMult, rango, valorDeBandas, type Bandas, type NumBandas } from '../logica';
import { useGuardado, toque } from '../util';
import { ResBandas } from '../components/Dibujos';
import { Resultado } from '../components/Resultado';

type Clave = 'b1' | 'b2' | 'b3' | 'mult' | 'tol';
const CLAVES: Record<NumBandas, Clave[]> = {
  4: ['b1', 'b2', 'mult', 'tol'],
  5: ['b1', 'b2', 'b3', 'mult', 'tol'],
};

const CIFRAS = COLORES.filter((c) => c.digito !== null).map((c) => c.id);
/** Nombre de cada banda y qué colores tienen sentido en ella. */
const BANDA: Record<Clave, { n: string; corto: string; op: ColorId[] }> = {
  b1: { n: '1.ª banda', corto: '1.ª', op: CIFRAS },
  b2: { n: '2.ª banda', corto: '2.ª', op: CIFRAS },
  b3: { n: '3.ª banda', corto: '3.ª', op: CIFRAS },
  mult: { n: 'Multiplicador', corto: 'Mult.', op: COLORES.map((c) => c.id) },
  tol: { n: 'Tolerancia', corto: 'Tol.', op: COLORES.filter((c) => c.tolerancia).map((c) => c.id) },
};

const INICIAL: Bandas = { b1: 'Verde', b2: 'Naranja', mult: 'Verde', tol: 'Rojo' };

export function Colores() {
  const [b, setB] = useGuardado<Bandas>('bandas', INICIAL);
  const [sel, setSel] = useGuardado('bandaSel', 0);
  const [n, setN] = useGuardado<NumBandas>('numBandas', 4);
  const claves = CLAVES[n];
  const clave = claves[sel] ?? 'b1';
  const { ohm, tolerancia } = valorDeBandas(b, n);
  const actual = b[clave] ?? null;

  const cambiarN = (k: NumBandas) => {
    toque();
    if (k === n) return;
    setB(cambiarBandas(b, k));
    setN(k);
    setSel(0);
  };

  const elegir = (id: ColorId | null) => {
    toque();
    setB({ ...b, [clave]: id });
    if (sel < n - 1) setSel(sel + 1); // avanza solo a la banda siguiente
  };

  /** Lo que aporta un color en una banda: la cifra, ×mult o ±%. */
  const detalle = (k: Clave, id: ColorId) => {
    const c = color(id);
    return k === 'mult' ? `×${fmtMult(c.multiplo)}` : k === 'tol' ? c.tolerancia : String(c.digito);
  };
  const leyenda = (k: Clave) => {
    const id = b[k];
    return id ? <>{color(id).nombre}<span>{detalle(k, id)}</span></> : 'Sin banda';
  };

  return (
    <div className="pag dos">
      <div className="col">
      <div className="fila-ent">
        <span className="etq">Cantidad de bandas</span>
        <div className="seg" role="radiogroup" aria-label="Cantidad de bandas" data-tut="num-bandas">
          {([4, 5] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={n === k} className={n === k ? 'on' : ''} onClick={() => cambiarN(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="lienzo" data-tut="res-dibujo">
        <ResBandas
          bandas={claves.map((k) => b[k] ?? null)}
          sel={sel}
          onBanda={(i) => { toque(); setSel(i); }}
          etiquetas={claves.map((k) => { const id = b[k]; return id ? detalle(k, id) : '—'; })}
        />
      </div>

      <div className={'bandas-sel' + (n === 5 ? ' cinco' : '')} role="tablist" aria-label="Banda a cambiar">
        {claves.map((k, i) => {
          const id = b[k];
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={sel === i}
              className={'banda-btn' + (sel === i ? ' on' : '')}
              onClick={() => { toque(); setSel(i); }}
            >
              <span className="banda-mues" style={{ background: id ? color(id).hex : 'transparent' }} />
              <span className="banda-n">{BANDA[k].corto}</span>
              <span className="banda-l">{leyenda(k)}</span>
            </button>
          );
        })}
      </div>

      <span className="etq paleta-etq">{clave === 'mult' ? 'Color del multiplicador' : `Color de la ${BANDA[clave].n.toLowerCase()}`}</span>
      <div className="paleta" data-tut="paleta" role="radiogroup" aria-label={`Color de ${BANDA[clave].n}`}>
        {BANDA[clave].op.map((id) => {
          const c = color(id);
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={actual === id}
              className={'color' + (actual === id ? ' on' : '')}
              style={{ background: c.hex, color: c.tinta }}
              onClick={() => elegir(id)}
            >
              <span className={'color-det' + (clave === 'tol' && c.tolerancia!.length > 5 ? ' largo' : '')}>{detalle(clave, id)}</span>
              <span className="color-n">{c.nombre}</span>
            </button>
          );
        })}
        {clave === 'tol' && n === 4 && (
          <button
            type="button"
            role="radio"
            aria-checked={actual === null}
            className={'color ninguna' + (actual === null ? ' on' : '')}
            onClick={() => elegir(null)}
          >
            <span className="color-det">—</span>
            <span className="color-n">Sin banda</span>
          </button>
        )}
      </div>

      </div>

      <div className="col col-res">
        <Resultado sistema="res" valor={ohm} extra={[
          { k: 'Tolerancia', v: tolerancia },
          { k: 'Midiendo tiene que dar', v: rango(ohm, tolerancia, 'res'), ancho: true },
        ]} />
        <details className="ayuda">
          <summary>¿Cómo se leen los colores?</summary>
          <p>
            Poné la resistencia con la banda dorada o plateada a la derecha. Las <b>dos primeras bandas</b> son cifras, la
            <b> tercera</b> dice cuántos ceros agregar y la <b>última</b> es la tolerancia. Ej.: marrón-negro-rojo = 10 × 100 = <b>1 kΩ</b>.
          </p>
          <p>
            Las de <b>5 bandas</b> (cuerpo celeste, ±1% o mejores) tienen <b>tres cifras</b> antes del multiplicador. Si no tiene banda de tolerancia, es ±20%.
          </p>
        </details>
      </div>
    </div>
  );
}
