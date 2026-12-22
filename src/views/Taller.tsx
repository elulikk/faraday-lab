import { useGuardado, toque } from '../util';
import { Smd } from './taller/Smd';
import { Ohm } from './taller/Ohm';
import { Asociar } from './taller/Asociar';

export const HERRAMIENTAS = [
  {
    id: 'smd',
    t: 'Código SMD',
    ico: <path d="M3 7h18v10H3zM7 7v10M17 7v10" />,
  },
  {
    id: 'ohm',
    t: 'Ley de Ohm',
    ico: <path d="M4 19h5v-2.2a6.5 6.5 0 1 1 6 0V19h5" />,
  },
  {
    id: 'asociar',
    t: 'Serie / paralelo',
    ico: <path d="M2 12h4M18 12h4M6 6v12M18 6v12M6 6h2.5M15.5 6H18M6 18h2.5M15.5 18H18M8.5 4h7v4h-7zM8.5 16h7v4h-7z" />,
  },
] as const;
export type Herramienta = (typeof HERRAMIENTAS)[number]['id'];

export function Taller() {
  const [h, setH] = useGuardado<Herramienta>('herramienta', 'smd');
  return (
    <div className="pag">
      <div className="herr" role="tablist" aria-label="Herramientas" data-tut="herr">
        {HERRAMIENTAS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={h === x.id} className={'herr-b' + (h === x.id ? ' on' : '')} onClick={() => { toque(); setH(x.id); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {x.ico}
            </svg>
            <span>{x.t}</span>
          </button>
        ))}
      </div>
      {h === 'smd' && <Smd />}
      {h === 'ohm' && <Ohm />}
      {h === 'asociar' && <Asociar />}
    </div>
  );
}
