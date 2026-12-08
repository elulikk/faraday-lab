import { useHash, toque } from './util';
import { Logo } from './components/Dibujos';
import { Codigo } from './views/Codigo';
import { Colores } from './views/Colores';
import { Valor } from './views/Valor';

const TABS = ['codigo', 'colores', 'valor'] as const;
type Tab = (typeof TABS)[number];

const INFO: Record<Tab, { t: string; sub: string; ico: JSX.Element }> = {
  codigo: {
    t: 'Código',
    sub: 'Código impreso → valor',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <ellipse cx="12" cy="10" rx="8" ry="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M9 16.5V22M15 16.5V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8.5 10h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  colores: {
    t: 'Colores',
    sub: 'Bandas de color → valor',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="4" width="19" height="12" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M8 4v12M12 4v12M16 4v12" stroke="currentColor" strokeWidth="2" />
        <path d="M9 16v6M15 16v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  valor: {
    t: 'A colores',
    sub: 'Valor → bandas de color',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h7M7.5 3.5v7M4 18h7M14 5l6 14M20 5l-6 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
};

export function App() {
  const [tab, ir] = useHash(TABS, 'codigo');
  return (
    <div className="app">
      <header className="top">
        <span className="marca">
          <Logo />
          <span className="marca-n">FARADIO</span>
        </span>
        <span className="top-sub">{INFO[tab].sub}</span>
      </header>

      <main key={tab}>
        {tab === 'codigo' && <Codigo />}
        {tab === 'colores' && <Colores />}
        {tab === 'valor' && <Valor />}
      </main>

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
