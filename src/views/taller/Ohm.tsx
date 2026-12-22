import { comercial, corto, fmtSig, leerNumero, leerOhm } from '../../logica';
import { leyDeOhm, potenciaRecomendada, type Circuito, type Magnitud } from '../../taller';
import { useGuardado, toque } from '../../util';
import { CampoNum } from '../../components/CampoNum';
import { Circuito as DibCircuito } from '../../components/Dibujos';

interface Def { k: Magnitud; n: string; u: readonly string[]; f: readonly number[] }
const DEFS: Def[] = [
  { k: 'V', n: 'Tensión', u: ['mV', 'V', 'kV'], f: [1e-3, 1, 1e3] },
  { k: 'I', n: 'Corriente', u: ['µA', 'mA', 'A'], f: [1e-6, 1e-3, 1] },
  { k: 'R', n: 'Resistencia', u: ['Ω', 'kΩ', 'MΩ'], f: [1, 1e3, 1e6] },
  { k: 'P', n: 'Potencia', u: ['mW', 'W', 'kW'], f: [1e-3, 1, 1e3] },
];
interface Dato { k: Magnitud; txt: string; u: number }

const INICIAL: Dato[] = [
  { k: 'V', txt: '12', u: 1 },
  { k: 'R', txt: '470', u: 0 },
];
const def = (k: Magnitud) => DEFS.find((d) => d.k === k)!;
const leer = (d: Dato) => {
  const f = def(d.k).f[d.u];
  if (d.k === 'R') return leerOhm(d.txt, f);
  const n = leerNumero(d.txt);
  return n === null ? null : n * f;
};
/** Unidad más cómoda para mostrar un valor calculado. */
const mejorU = (k: Magnitud, v: number) => {
  const f = def(k).f;
  const x = +v.toPrecision(4);
  return x >= f[2] ? 2 : x >= f[1] ? 1 : 0;
};

export function Ohm() {
  // Los dos datos que puso el usuario, del más viejo al más nuevo; las otras dos magnitudes salen de ahí.
  const [datos, setDatos] = useGuardado<Dato[]>('ohmDatos', INICIAL);
  const vals = datos.map(leer);
  const entrada: Partial<Circuito> = {};
  datos.forEach((d, i) => { if (vals[i] !== null) entrada[d.k] = vals[i]!; });
  const r = leyDeOhm(entrada);
  const completos = vals.every((v) => v !== null);

  const poner = (k: Magnitud, txt: string, u: number) =>
    setDatos((ds) =>
      ds.some((d) => d.k === k)
        ? ds.map((d) => (d.k === k ? { k, txt, u } : d))
        : [ds[1], { k, txt, u }], // un dato nuevo reemplaza al más viejo
    );

  const calculadaR = !datos.some((d) => d.k === 'R');
  const com = r && calculadaR ? comercial(r.R, 'E24') : null;
  const pot = r && r.P > 0 ? potenciaRecomendada(r.P) : null;
  const etq = (k: Magnitud) => {
    if (!r) return '—';
    const u = mejorU(k, r[k]);
    return `${fmtSig(r[k] / def(k).f[u])} ${def(k).u[u]}`;
  };

  return (
    <div className="dos">
      <div className="col">
        <div className="lienzo">
          <DibCircuito v={etq('V')} i={etq('I')} r={etq('R')} p={etq('P')} />
        </div>
      </div>
      <div className="col">
        <div>
          <span className="etq">Escribí dos y salen los otros dos</span>
          <div className="cns">
            {DEFS.map(({ k, n, u }) => {
              const i = datos.findIndex((d) => d.k === k);
              const d = i < 0 ? null : datos[i];
              const uc = r ? mejorU(k, r[k]) : 1;
              return (
                <CampoNum
                  key={k}
                  nombre={n}
                  unidades={u}
                  calculado={!d}
                  mal={!!d && d.txt.trim() !== '' && vals[i] === null}
                  txt={d ? d.txt : r ? fmtSig(r[k] / def(k).f[uc]).replace(/\./g, '') : ''}
                  uni={d ? d.u : uc}
                  onTxt={(t) => poner(k, t, d ? d.u : uc)}
                  onUni={(x) => d && poner(k, d.txt, x)}
                />
              );
            })}
          </div>
        </div>
        {!r && completos && <p className="aviso">Con esos valores no hay cuenta posible: revisá que ninguno sea cero.</p>}
        {r && r.P > 0 && (
          <dl className="res-extra">
            <div>
              <dt>Usar resistencia de</dt>
              <dd>{pot ?? 'más de 100 W'}</dd>
            </div>
            <div>
              <dt>{com ? 'Comercial (E24)' : 'Disipa'}</dt>
              <dd>{com ? corto(com.valor, 'res') : etq('P')}</dd>
            </div>
            <p className="nota ancho">La potencia recomendada ya tiene el doble de margen para que no trabaje caliente.</p>
          </dl>
        )}
        <button type="button" className="btn ghost" onClick={() => { toque(); setDatos(INICIAL); }}>
          Volver al ejemplo
        </button>
      </div>
    </div>
  );
}
