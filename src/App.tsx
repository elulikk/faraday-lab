import { useState } from 'react';
import { useHash, useGuardado, toque } from './util';
import { Logo } from './components/Dibujos';
import { Codigo } from './views/Codigo';
import { Colores } from './views/Colores';
import { Valor } from './views/Valor';
import { Taller } from './views/Taller';
import { Acerca } from './views/Acerca';
import { useActualizador } from './actualizador';
import { AvisoActualizar } from './components/AvisoActualizar';
import { Tutorial, type PasoTut } from './components/Tutorial';
import { VERSION } from './novedades';

const TABS = ['codigo', 'colores', 'valor', 'taller'] as const;
const RUTAS = [...TABS, 'acerca'] as const;
type Tab = (typeof TABS)[number];

const INFO: Record<Tab, { t: string; sub: string; ico: JSX.Element }> = {
  codigo: {
    t: 'Capacitor',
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
    t: 'Resistencia',
    sub: 'Colores → ohm',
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
    sub: 'Valor → bandas',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h7M7.5 3.5v7M4 18h7M14 5l6 14M20 5l-6 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  taller: {
    t: 'Taller',
    sub: 'SMD, Ohm, serie/paralelo',
    ico: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 7.2a5 5 0 0 1-6.7 5.8L7 19.8a2 2 0 0 1-2.8-2.8L11 10.200A5 5 0 0 1 16.8 3.5L14 6.300l.6 3.100 3.100.6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
};

const TUT: Record<Tab, PasoTut[]> = {
  codigo: [
    { en: 'cod-in', titulo: 'Escribí el código', texto: 'Copiá lo que dice el capacitor: 104, 473J, 2A104K… El dibujo de arriba lo muestra tal cual.' },
    { en: 'partes', titulo: 'Cada parte, explicada', texto: 'El código se separa solo en tensión, cifras, multiplicador y tolerancia. Cada parte tiene su color, igual que la rayita del dibujo.' },
    { en: 'res', titulo: 'El valor', texto: 'Sale en pF, nF y µF; la unidad más cómoda va grande. Tocá cualquiera para copiarla.' },
    { en: 'recientes', titulo: 'Atajos', texto: 'Acá quedan los últimos códigos que leíste. Tocalos para volver a verlos.' },
  ],
  colores: [
    { en: 'num-bandas', titulo: '¿4 o 5 bandas?', texto: 'Contá las bandas y elegí. Las de 5 (cuerpo celeste) son de precisión y tienen una cifra más.' },
    { en: 'res-dibujo', titulo: 'Tocá una banda', texto: 'Elegí qué banda cambiar tocándola en el dibujo o en los botones de abajo.' },
    { en: 'paleta', titulo: 'Elegí el color', texto: 'Al tocar un color pasa sola a la banda siguiente. Así cargás una resistencia en segundos.' },
    { en: 'res', titulo: 'El valor', texto: 'En Ω, kΩ y MΩ, con la tolerancia. Tocá un valor para copiarlo.' },
  ],
  valor: [
    { en: 'val-in', titulo: 'Escribí el valor', texto: 'Poné el número y elegí la unidad: Ω, kΩ o MΩ. También entiende 4k7, 10k o 2M2.' },
    { en: 'pasos', titulo: 'Ajustá de a poco', texto: 'Con + y − sumás o restás. Mantené apretado para que vaya rápido.' },
    { en: 'res-dibujo', titulo: 'Los colores', texto: 'Estas son las bandas que tenés que buscar en la resistencia.' },
    { en: 'series', titulo: 'Lo que se consigue', texto: 'El valor de fábrica más cercano en cada serie y cuánto se aparta del que pediste.' },
  ],
  taller: [
    { en: 'herr', titulo: 'Herramientas', texto: 'Código SMD: lee las resistencias de superficie. Ley de Ohm: escribí dos datos y salen los otros. Serie / paralelo: el valor total de varias juntas.' },
  ],
};

const BIENVENIDA: PasoTut = {
  titulo: 'Bienvenido a Faraday Lab',
  texto: 'Te ayuda a leer capacitores y resistencias en el taller. Te muestro cómo se usa en menos de un minuto.',
};
const FINAL: PasoTut[] = [
  { en: 'nav', titulo: 'Todo a mano', texto: 'Capacitor, Resistencia, Ω → colores y Taller. Cambiá de una a otra desde acá.' },
  { en: 'ayuda-b', titulo: '¿Te perdiste?', texto: 'Este botón repite la explicación de la pantalla en la que estés. ¡Listo, a medir!' },
];

export function App() {
  const [ruta, ir] = useHash(RUTAS, 'codigo');
  const tab = ruta === 'acerca' ? null : ruta;
  const act = useActualizador();
  const [visto, setVisto] = useGuardado('tutVisto', false);
  const [tut, setTut] = useState<PasoTut[] | null>(() =>
    visto || ruta === 'acerca' ? null : [BIENVENIDA, ...TUT[ruta as Tab], ...FINAL],
  );

  const cerrarTut = () => {
    setTut(null);
    setVisto(true);
  };

  return (
    <div className="app">
      <header className="top">
        <span className="marca">
          <Logo />
          <span className="marca-n">FARADAY LAB</span>
        </span>
        <span className="top-sub">{tab ? INFO[tab].sub : 'Acerca de'}</span>
        {tab && (
          <button
            type="button"
            className="ico-b"
            data-tut="ayuda-b"
            aria-label="Cómo se usa esta pantalla"
            title="Cómo se usa"
            onClick={() => { toque(); setTut(TUT[tab]); }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M9.3 9.2a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9v.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="17.3" r="1.3" fill="currentColor" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className={'ico-b' + (ruta === 'acerca' ? ' on' : '')}
          aria-label="Acerca de y novedades"
          title="Acerca de y novedades"
          onClick={() => { toque(); ruta === 'acerca' ? history.back() : ir('acerca'); }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="7.5" r="1.4" fill="currentColor" />
          </svg>
        </button>
      </header>

      <nav className="nav" aria-label="Calculadoras" data-tut="nav">
        {TABS.map((k) => (
          <button
            key={k}
            type="button"
            className={'nav-b' + (tab === k ? ' on' : '')}
            aria-current={tab === k ? 'page' : undefined}
            onClick={() => { toque(); ir(k); }}
          >
            {INFO[k].ico}
            <span className="nav-t">{INFO[k].t}</span>
            <span className="nav-s">{INFO[k].sub}</span>
          </button>
        ))}
        <div className="nav-pie">
          <span>v{VERSION}</span>
          <span>Tiniebla Studio</span>
        </div>
      </nav>

      <main key={ruta}>
        {tab === 'codigo' && <Codigo />}
        {tab === 'colores' && <Colores />}
        {tab === 'valor' && <Valor />}
        {tab === 'taller' && <Taller />}
        {ruta === 'acerca' && <Acerca act={act} verTut={() => { ir('codigo'); setTut([BIENVENIDA, ...TUT.codigo, ...FINAL]); }} />}
      </main>

      <AvisoActualizar act={act} />
      {tut && <Tutorial key={tut.map((p) => p.titulo).join()} pasos={tut} onFin={cerrarTut} />}
    </div>
  );
}
