import { corto, leerNumero, leerOhm, UNIDADES, type Sistema } from '../../logica';
import { equivalente, type Union } from '../../taller';
import { useGuardado, toque } from '../../util';
import { CampoNum } from '../../components/CampoNum';
import { Asociacion } from '../../components/Dibujos';
import { Resultado } from '../../components/Resultado';

const MAX = 6;
interface Comp { id: number; txt: string; u: number }
const INICIAL: Record<Sistema, Comp[]> = {
  res: [{ id: 1, txt: '1', u: 1 }, { id: 2, txt: '2,2', u: 1 }],
  cap: [{ id: 1, txt: '100', u: 1 }, { id: 2, txt: '47', u: 1 }],
};

export function Asociar() {
  const [sis, setSis] = useGuardado<Sistema>('asocSis', 'res');
  const [union, setUnion] = useGuardado<Union>('asocUnion', 'paralelo');
  const [todos, setTodos] = useGuardado('asocComp', INICIAL);
  const comps = todos[sis];
  const setComps = (c: Comp[]) => setTodos({ ...todos, [sis]: c });

  const vals = comps.map((c) => {
    const f = 10 ** (3 * c.u);
    if (sis === 'res') return leerOhm(c.txt, f);
    const n = leerNumero(c.txt);
    return n === null ? null : n * f;
  });
  const buenos = vals.filter((v): v is number => v !== null);
  const letra = sis === 'res' ? 'R' : 'C';

  return (
    <div className="dos">
      <div className="col">
        <div className="fila-ent">
          <div className="seg" role="radiogroup" aria-label="Componente">
            {(['res', 'cap'] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={sis === s} className={sis === s ? 'on' : ''} onClick={() => { toque(); setSis(s); }}>
                {s === 'res' ? 'R' : 'C'}
              </button>
            ))}
          </div>
          <div className="seg" role="radiogroup" aria-label="Conexión">
            {(['serie', 'paralelo'] as const).map((x) => (
              <button key={x} type="button" role="radio" aria-checked={union === x} className={union === x ? 'on' : ''} onClick={() => { toque(); setUnion(x); }}>
                {x === 'serie' ? 'Serie' : 'Paralelo'}
              </button>
            ))}
          </div>
        </div>
        <div className="lienzo">
          <Asociacion union={union} sistema={sis} etiquetas={vals.map((v, i) => (v === null ? `${letra}${i + 1}` : corto(v, sis)))} />
        </div>
      </div>

      <div className="col">
        <div className="cns">
          {comps.map((c, i) => (
            <CampoNum
              key={c.id}
              nombre={`${letra}${i + 1}`}
              txt={c.txt}
              unidades={UNIDADES[sis]}
              uni={c.u}
              mal={c.txt.trim() !== '' && vals[i] === null}
              onTxt={(txt) => setComps(comps.map((x) => (x.id === c.id ? { ...x, txt } : x)))}
              onUni={(u) => setComps(comps.map((x) => (x.id === c.id ? { ...x, u } : x)))}
              quitar={comps.length > 2 ? () => setComps(comps.filter((x) => x.id !== c.id)) : undefined}
            />
          ))}
          {comps.length < MAX && (
            <button
              type="button"
              className="btn ghost agregar"
              onClick={() => { toque(); setComps([...comps, { id: Math.max(...comps.map((c) => c.id)) + 1, txt: '', u: comps[comps.length - 1].u }]); }}
            >
              + Agregar {sis === 'res' ? 'resistencia' : 'capacitor'}
            </button>
          )}
        </div>
        <Resultado sistema={sis} valor={buenos.length >= 2 ? equivalente(buenos, union, sis) : null} />
        <p className="nota">
          {(union === 'serie') === (sis === 'res')
            ? 'Los valores se suman.'
            : 'El total siempre da menos que el más chico.'}
          {sis === 'cap' && union === 'paralelo' && ' La tensión máxima es la del capacitor que menos aguanta.'}
        </p>
      </div>
    </div>
  );
}
