import { useHash, toque } from './util';
import { Logo } from './components/Dibujos';
import { Codigo } from './views/Codigo';
import { Colores } from './views/Colores';
import { Valor } from './views/Valor';
import { Acerca } from './views/Acerca';
import { useActualizador } from './actualizador';
import { AvisoActualizar } from './components/AvisoActualizar';

const TABS = ['codigo', 'colores', 'valor'] as const;
const RUTAS = [...TABS, 'acerca'] as const;
type Tab = (typeof TABS)[number];

const INFO: Record<Tab, { t: string; sub: string; ico: JSX.Element }> = {
  codigo: {
    t: 'Capacitor',
    sub: 'código → valor',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <ellipse cx="12" cy="10" rx="8" ry="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M9 16.5V22M15 16.5V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8.5 10h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  colores: {
    t: 'Resistencia',
    sub: 'colores → Ω',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="4" width="19" height="12" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M8 4v12M12 4v12M16 4v12" stroke="currentColor" strokeWidth="2" />
        <path d="M9 16v6M15 16v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  valor: {
    t: 'Ω → colores',
    sub: 'Ω → colores',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h7M7.5 3.5v7M4 18h7M14 5l6 14M20 5l-6 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
};

export function App() {
  const [ruta, ir] = useHash(RUTAS, 'codigo');
  const tab = ruta === 'acerca' ? null : ruta;
  const act = useActualizador();
  return (
    <div className="app">
      <header className="top">
        <span className="marca">
          <Logo />
          <span className="marca-n">FARADAY LAB</span>
        </span>
        <span className="top-sub">{tab ? INFO[tab].sub : 'Acerca de'}</span>
        <button
          type="button"
          className={'info-b' + (ruta === 'acerca' ? ' on' : '')}
          aria-label="Acerca de y novedades"
          onClick={() => { toque(); ruta === 'acerca' ? history.back() : ir('acerca'); }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="7.5" r="1.4" fill="currentColor" />
          </svg>
        </button>
      </header>

      <main key={ruta}>
        {tab === 'codigo' && <Codigo />}
        {tab === 'colores' && <Colores />}
        {tab === 'valor' && <Valor />}
        {ruta === 'acerca' && <Acerca act={act} />}
      </main>

      <AvisoActualizar act={act} />

      <nav className="nav" aria-label="Calculadoras">
        {TABS.map((k) => (
          <button
            key={k}
            type="button"
            className={'nav-b' + (tab === k ? ' on' : '')}
            aria-current={tab === k ? 'page' : undefined}
            onClick={() => { toque(); ir(k); }}
          >
            {INFO[k].ico}
            <span>{INFO[k].t}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
