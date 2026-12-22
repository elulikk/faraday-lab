import { color, type ColorId } from '../datos';
import type { Parte } from '../logica';

export function Logo({ alto = 26 }: { alto?: number }) {
  return (
    <svg viewBox="0 0 32 32" height={alto} width={alto} aria-hidden="true">
      <path d="M2 16h10M20 16h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="5" width="3.5" height="22" rx="1" fill="var(--acc)" />
      <rect x="17.5" y="5" width="3.5" height="22" rx="1" fill="var(--acc)" />
    </svg>
  );
}

/** Color de cada parte del código (el mismo en el dibujo y en las tarjetas). */
export function colorParte(p: Pick<Parte, 'que' | 'ok'>) {
  if (!p.ok) return 'var(--mal)';
  switch (p.que) {
    case 'Tensión': return 'var(--p-ten)';
    case 'Valor':
    case 'Cifras': return 'var(--p-cif)';
    case 'Multiplicador': return 'var(--p-mul)';
    case 'Tolerancia': return 'var(--p-tol)';
    default: return 'var(--mal)';
  }
}

/* Cuerpo de la resistencia: dos bulbos en las puntas y la parte del medio más finita. */
const CUERPO =
  'M70 30C51 30 40 42 40 63C40 84 51 96 70 96C84 96 88 88 101 88L219 88C232 88 236 96 250 96C269 96 280 84 280 63C280 42 269 30 250 30C236 30 232 38 219 38L101 38C88 38 84 30 70 30Z';
const X4 = [62, 108, 146, 236];
const X5 = [60, 104, 134, 164, 238];
const W = 20;

/**
 * Resistencia axial con bandas de color.
 * `sel` resalta la banda elegida; `onBanda` permite tocar cada banda; `etiquetas` se escriben debajo.
 */
export function ResBandas({
  bandas,
  sel,
  onBanda,
  etiquetas,
}: {
  bandas: (ColorId | null)[];
  sel?: number;
  onBanda?: (i: number) => void;
  etiquetas?: (string | null)[];
}) {
  const cinco = bandas.length === 5; // las de 5 bandas son de película metálica: cuerpo celeste
  const X = cinco ? X5 : X4;
  const pad = cinco ? 5 : 9;
  return (
    <svg className="dib res-dib" viewBox="0 0 320 148" role="img" aria-label="Resistencia con bandas de color">
      <defs>
        <linearGradient id="r-cuerpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cinco ? '#c4e4ee' : '#f1e2bd'} />
          <stop offset="0.35" stopColor={cinco ? '#86bccd' : '#d9bf88'} />
          <stop offset="1" stopColor={cinco ? '#3f7487' : '#8f7445'} />
        </linearGradient>
        <linearGradient id="r-brillo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id="r-alambre" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3e7ec" />
          <stop offset="1" stopColor="#7d838c" />
        </linearGradient>
        <radialGradient id="r-sombra">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id="r-forma">
          <path d={CUERPO} />
        </clipPath>
      </defs>
      <ellipse cx="160" cy="108" rx="132" ry="8" fill="url(#r-sombra)" />
      <rect x="2" y="60" width="44" height="6" rx="3" fill="url(#r-alambre)" />
      <rect x="274" y="60" width="44" height="6" rx="3" fill="url(#r-alambre)" />
      <path d={CUERPO} fill="url(#r-cuerpo)" />
      <g clipPath="url(#r-forma)">
        {bandas.map((b, i) => {
          const c = b ? color(b) : null;
          return (
            <rect
              key={i}
              className="banda"
              x={X[i]}
              y={20}
              width={W}
              height={90}
              fill={c ? c.hex : 'transparent'}
              stroke={c ? 'none' : '#7a6440'}
              strokeWidth="1.5"
              strokeDasharray={c ? undefined : '4 4'}
            />
          );
        })}
        <rect x="30" y="20" width="260" height="90" fill="url(#r-brillo)" pointerEvents="none" />
      </g>
      <path d={CUERPO} fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="1" />

      {sel !== undefined && (
        <g className="res-flecha" style={{ transform: `translateX(${X[sel] + W / 2}px)` }}>
          <path d="M-8 6 l8 9 l8 -9z" fill="var(--acc)" />
          <rect x={-W / 2 - 4} y="24" width={W + 8} height="78" rx="5" fill="none" stroke="var(--acc)" strokeWidth="2.5" />
        </g>
      )}

      {etiquetas &&
        etiquetas.map((t, i) =>
          t ? (
            <text key={i} x={X[i] + W / 2} y="134" textAnchor="middle" className={'res-etq' + (sel === i ? ' on' : '')}>
              {t}
            </text>
          ) : null,
        )}

      {onBanda &&
        X.map((x, i) => (
          <rect
            key={i}
            x={x - pad}
            y={0}
            width={W + pad * 2}
            height={148}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onClick={() => onBanda(i)}
          >
            <title>Cambiar banda {i + 1}</title>
          </rect>
        ))}
    </svg>
  );
}

/**
 * Capacitor cerámico de disco con el código impreso.
 * Cada parte del código se subraya con su color (tensión, cifras, multiplicador, tolerancia).
 */
export function CapDisco({ texto, partes = [] }: { texto: string; partes?: Parte[] }) {
  const t = texto || '···';
  const n = t.length;
  const fs = n > 8 ? 19 : n > 6 ? 23 : n > 4 ? 28 : 34;
  const cw = fs * 0.68;
  const x0 = 150 - (n * cw) / 2;
  const yb = 72;

  let pos = 0;
  const marcas = texto
    ? partes.map((p) => {
        const m = { x: x0 + pos * cw + 2, w: p.texto.length * cw - 4, c: colorParte(p) };
        pos += p.texto.length;
        return m;
      })
    : [];

  return (
    <svg className="dib disco" viewBox="0 0 300 176" role="img" aria-label={`Capacitor cerámico con el código ${texto}`}>
      <defs>
        <radialGradient id="d-cuerpo" cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f7c06b" />
          <stop offset="0.55" stopColor="#d9892b" />
          <stop offset="1" stopColor="#9a5414" />
        </radialGradient>
        <radialGradient id="d-brillo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="d-alambre" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d838c" />
          <stop offset="0.5" stopColor="#e3e7ec" />
          <stop offset="1" stopColor="#7d838c" />
        </linearGradient>
        <radialGradient id="d-sombra">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="168" rx="70" ry="6" fill="url(#d-sombra)" />
      <path d="M131 112V132L121 142V170M169 112V132L179 142V170" stroke="#9aa0a8" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* gota de resina donde entran las patas */}
      <path d="M122 108C126 124 136 126 150 126C164 126 174 124 178 108Z" fill="#b8681c" />
      <ellipse cx="150" cy="64" rx="80" ry="60" fill="url(#d-cuerpo)" />
      <ellipse cx="150" cy="64" rx="80" ry="60" fill="none" stroke="#7a3f0c" strokeWidth="2" strokeOpacity="0.6" />
      <ellipse cx="118" cy="30" rx="30" ry="12" fill="url(#d-brillo)" transform="rotate(-18 118 30)" />

      {marcas.map((m, i) => (
        <rect key={i} x={m.x} y={yb + 8} width={Math.max(4, m.w)} height="6" rx="3" fill={m.c} stroke="#3b1f06" strokeWidth="1" />
      ))}
      {t.split('').map((ch, i) => (
        <text key={i} x={x0 + i * cw + cw / 2} y={yb} textAnchor="middle" className="disco-txt" fontSize={fs}>
          {ch}
        </text>
      ))}
    </svg>
  );
}
