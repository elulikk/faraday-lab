import { COLORES, color, type ColorId } from '../datos';
import { valorDeBandas, type Bandas } from '../logica';
import { useGuardado, toque } from '../util';
import { ResBandas } from '../components/Dibujos';
import { Resultado } from '../components/Resultado';

const NOMBRES = ['1.ª banda', '2.ª banda', 'Multiplicador', 'Tolerancia'];
const CORTOS = ['1.ª', '2.ª', 'Mult.', 'Tol.'];
const CLAVES = ['b1', 'b2', 'mult', 'tol'] as const;

/** Qué colores tienen sentido en cada banda. */
const OPCIONES: ColorId[][] = [
  COLORES.filter((c) => c.digito !== null).map((c) => c.id),
  COLORES.filter((c) => c.digito !== null).map((c) => c.id),
  COLORES.map((c) => c.id),
  COLORES.filter((c) => c.tolerancia).map((c) => c.id),
];

const INICIAL: Bandas = { b1: 'Verde', b2: 'Naranja', mult: 'Verde', tol: 'Rojo' };

export function Colores() {
  const [b, setB] = useGuardado<Bandas>('bandas', INICIAL);
  const [sel, setSel] = useGuardado('bandaSel', 0);
  const { ohm, tolerancia } = valorDeBandas(b);
  const actual = b[CLAVES[sel]];

  const elegir = (id: ColorId | null) => {
    toque();
    setB({ ...b, [CLAVES[sel]]: id });
    if (sel < 3) setSel(sel + 1); // avanza solo a la banda siguiente
  };

  const leyenda = (i: number) => {
    const id = b[CLAVES[i]];
    if (!id) return 'Sin banda';
    const c = color(id);
    if (i < 2) return `${c.nombre} · ${c.digito}`;
    if (i === 2) return `${c.nombre} · ×${c.multiplo.toLocaleString('es-AR')}`;
    return `${c.nombre} · ${c.tolerancia}`;
  };

  const corta = (i: number) => {
    const id = b[CLAVES[i]];
    if (!id) return '—';
    const c = color(id);
    return i < 2 ? String(c.digito) : i === 2 ? `×${fmtMult(c.multiplo)}` : c.tolerancia;
  };

  return (
    <div className="pag dos">
      <div className="col">
      <div className="lienzo" data-tut="res-dibujo">
        <ResBandas
          bandas={[b.b1, b.b2, b.mult, b.tol]}
          sel={sel}
          onBanda={(i) => { toque(); setSel(i); }}
          etiquetas={[0, 1, 2, 3].map(corta)}
        />
      </div>

      <div className="bandas-sel" role="tablist" aria-label="Banda a cambiar">
        {NOMBRES.map((n, i) => {
          const id = b[CLAVES[i]];
          return (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={sel === i}
              className={'banda-btn' + (sel === i ? ' on' : '')}
              onClick={() => { toque(); setSel(i); }}
            >
              <span className="banda-mues" style={{ background: id ? color(id).hex : 'transparent' }} />
              <span className="banda-n">{CORTOS[i]}</span>
              <span className="banda-l">{leyenda(i)}</span>
            </button>
          );
        })}
      </div>

      <span className="etq paleta-etq">Color de la {NOMBRES[sel].toLowerCase()}</span>
      <div className="paleta" data-tut="paleta" role="radiogroup" aria-label={`Color de ${NOMBRES[sel]}`}>
        {OPCIONES[sel].map((id) => {
          const c = color(id);
          const det = sel < 2 ? String(c.digito) : sel === 2 ? `×${fmtMult(c.multiplo)}` : c.tolerancia;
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
              <span className="color-det">{det}</span>
              <span className="color-n">{c.nombre}</span>
            </button>
          );
        })}
        {sel === 3 && (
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
        <Resultado sistema="res" valor={ohm} extra={[{ k: 'Tolerancia', v: tolerancia }]} />
        <details className="ayuda">
          <summary>¿Cómo se leen los colores?</summary>
          <p>
            Poné la resistencia con la banda dorada o plateada a la derecha. Las <b>dos primeras bandas</b> son cifras, la
            <b> tercera</b> dice cuántos ceros agregar y la <b>última</b> es la tolerancia. Ej.: marrón-negro-rojo = 10 × 100 = <b>1 kΩ</b>.
          </p>
        </details>
      </div>
    </div>
  );
}

function fmtMult(m: number) {
  if (m >= 1e9) return '1G';
  if (m >= 1e6) return `${m / 1e6}M`;
  if (m >= 1e3) return `${m / 1e3}k`;
  return m.toLocaleString('es-AR');
}
