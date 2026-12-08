import { color, type ColorId } from '../datos';

export function Logo({ alto = 26 }: { alto?: number }) {
  return (
    <svg viewBox="0 0 32 32" height={alto} width={alto} aria-hidden="true">
      <path d="M2 16h10M20 16h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="5" width="3.5" height="22" rx="1" fill="var(--acc)" />
      <rect x="17.5" y="5" width="3.5" height="22" rx="1" fill="var(--acc)" />
    </svg>
  );
}

/**
 * Capacitor de poliéster con bandas de color (el de "caramelito").
 * `sel` resalta la banda elegida; `onBanda` permite tocar cada banda.
 */
export function CapBandas({
  bandas,
  sel,
  onBanda,
}: {
  bandas: (ColorId | null)[];
  sel?: number;
  onBanda?: (i: number) => void;
}) {
  const X = [74, 118, 162, 214];
  const W = 30;
  return (
    <svg className="cap" viewBox="0 0 300 150" role="img" aria-label="Capacitor con bandas de color">
      <defs>
        <linearGradient id="cuerpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5468" />
          <stop offset="0.45" stopColor="#2b3242" />
          <stop offset="1" stopColor="#1a1f2a" />
        </linearGradient>
        <linearGradient id="brillo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <clipPath id="forma">
          <rect x="44" y="14" width="212" height="92" rx="24" />
        </clipPath>
      </defs>
      <path d="M110 104v44M190 104v44" stroke="#b7bcc4" strokeWidth="4" strokeLinecap="round" />
      <rect x="44" y="14" width="212" height="92" rx="24" fill="url(#cuerpo)" />
      <g clipPath="url(#forma)">
        {bandas.map((b, i) => {
          const c = b ? color(b) : null;
          return (
            <g key={i} onClick={onBanda ? () => onBanda(i) : undefined} style={onBanda ? { cursor: 'pointer' } : undefined}>
              <rect
                x={X[i]}
                y={10}
                width={W}
                height={100}
                fill={c ? c.hex : 'transparent'}
                stroke={c ? 'none' : '#6b7486'}
                strokeDasharray={c ? undefined : '4 4'}
              />
              {/* zona táctil más ancha que la banda */}
              {onBanda && <rect x={X[i] - 8} y={0} width={W + 16} height={120} fill="transparent" />}
            </g>
          );
        })}
        <rect x="44" y="14" width="212" height="92" fill="url(#brillo)" pointerEvents="none" />
      </g>
      {sel !== undefined && (
        <path
          d={`M${X[sel] + W / 2 - 9} 2 l9 9 l9 -9z`}
          fill="var(--acc)"
          className="cap-flecha"
          style={{ transform: `translateX(0)` }}
        />
      )}
    </svg>
  );
}

/** Capacitor cerámico de disco con el código impreso. */
export function CapDisco({ texto, sub }: { texto: string; sub?: string }) {
  const t = texto || '···';
  const fs = t.length > 6 ? 22 : t.length > 4 ? 26 : 32;
  return (
    <svg className="cap disco" viewBox="0 0 300 150" role="img" aria-label={`Capacitor cerámico con el código ${texto}`}>
      <defs>
        <radialGradient id="disco" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f2b45a" />
          <stop offset="0.6" stopColor="#d58a2c" />
          <stop offset="1" stopColor="#a5611a" />
        </radialGradient>
      </defs>
      <path d="M130 112v36M170 112v36" stroke="#b7bcc4" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="150" cy="62" rx="72" ry="56" fill="url(#disco)" />
      <text x="150" y={sub ? 62 : 72} textAnchor="middle" className="disco-txt" fontSize={fs}>
        {t}
      </text>
      {sub && (
        <text x="150" y="88" textAnchor="middle" className="disco-sub" fontSize="15">
          {sub}
        </text>
      )}
    </svg>
  );
}
