import { useState } from 'react';
import type { useActualizador } from '../actualizador';
import { VERSION } from '../novedades';

type Act = ReturnType<typeof useActualizador>;

/** Cartel de versión nueva, pegado arriba de la barra de pestañas (no tapa lo que estás usando). */
export function AvisoActualizar({ act }: { act: Act }) {
  const { estado, actualizar, posponer } = act;
  const [ver, setVer] = useState(false);
  if (estado.fase !== 'hay' && estado.fase !== 'bajando' && !(estado.fase === 'error' && estado.nueva)) return null;
  const nueva = estado.nueva!;
  const nuevas = nueva.novedades.filter((n) => n.v !== VERSION && esMayor(n.v, VERSION));

  return (
    <aside className="upd" role="status" aria-live="polite">
      <div className="upd-cab">
        <div className="grow">
          <b>Versión nueva: v{nueva.v}</b>
          <span className="upd-sub">Tenés la v{VERSION}</span>
        </div>
        {estado.fase !== 'bajando' && (
          <button type="button" className="btn ghost upd-x" onClick={posponer} aria-label="Más tarde">
            ✕
          </button>
        )}
      </div>

      {nuevas.length > 0 && (
        <button type="button" className="upd-ver" onClick={() => setVer(!ver)} aria-expanded={ver}>
          {ver ? 'Ocultar novedades' : 'Ver novedades'}
        </button>
      )}
      {ver && (
        <ul className="upd-lista">
          {nuevas.flatMap((n) => n.cambios.map((c) => <li key={n.v + c}>{c}</li>))}
        </ul>
      )}

      {estado.fase === 'bajando' ? (
        <div className="upd-prog">
          <div className="upd-barra"><i style={{ width: `${Math.round(estado.progreso * 100)}%` }} /></div>
          <span>{estado.paso}… {Math.round(estado.progreso * 100)}%</span>
        </div>
      ) : (
        <>
          {estado.fase === 'error' && <p className="upd-err">{estado.msg}</p>}
          <button type="button" className="btn pri upd-btn" onClick={actualizar}>
            {estado.fase === 'error' ? 'Reintentar' : 'Actualizar Faraday Lab'}
          </button>
        </>
      )}
    </aside>
  );
}

function esMayor(a: string, b: string) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}
