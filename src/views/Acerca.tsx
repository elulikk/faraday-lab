import { NOVEDADES, VERSION } from '../novedades';
import { Logo } from '../components/Dibujos';
import type { useActualizador } from '../actualizador';

export function Acerca({ act, verTut }: { act: ReturnType<typeof useActualizador>; verTut: () => void }) {
  const e = act.estado;
  const txt =
    e.fase === 'buscando' ? 'Buscando…'
    : e.fase === 'al-dia' ? 'Estás en la última versión.'
    : e.fase === 'hay' || e.fase === 'bajando' ? `Hay versión nueva: v${e.nueva.v} (abajo).`
    : e.fase === 'error' ? e.msg
    : 'Se busca sola al abrir y cada 3 horas.';
  return (
    <div className="pag acerca">
      <div className="ac-grid">
      <div className="col">
      <section className="ac-cab">
        <Logo alto={56} />
        <h1>FARADAY LAB</h1>
        <p className="ac-ver">Versión {VERSION}</p>
        <div className="ac-upd">
          <button type="button" className="btn" onClick={() => act.buscar(true)} disabled={e.fase === 'buscando' || e.fase === 'bajando'}>
            Buscar actualizaciones
          </button>
          <span>{txt}</span>
        </div>
        <p className="ac-desc">
          Calculadora de capacitores y resistencias para el taller: código impreso, bandas de color y valor a colores.
          Basada en la planilla CAPACITORES.xlsm.
        </p>
      </section>

      <section>
        <span className="etq">Cómo usarla</span>
        <button type="button" className="btn pri ac-tut" onClick={verTut}>Ver el tutorial de nuevo</button>
        <ul className="tips">
          <li>Tocá un resultado para copiarlo.</li>
          <li>En Resistencia, tocá una banda del dibujo para cambiarla; al elegir un color pasa sola a la siguiente.</li>
          <li>Mantené apretado + o − para que repita.</li>
          <li>El botón <b>?</b> de arriba explica la pantalla en la que estés.</li>
          <li>Desde el menú del navegador: <b>Agregar a pantalla de inicio</b> (celu) o <b>Instalar</b> (PC) para usarla como app.</li>
        </ul>
      </section>
      </div>

      <div className="col">
      <section>
        <span className="etq">Novedades</span>
        <div className="cambios">
          {NOVEDADES.map((n) => (
            <article key={n.v} className="cambio">
              <header>
                <b>v{n.v}</b>
                <span>{n.fecha}</span>
              </header>
              <ul>
                {n.cambios.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>


      </div>
      </div>

      <a className="ac-estudio" href="https://elulikk.github.io/tiniebla/" target="_blank" rel="noopener">
        <span className="etq">Hecho por</span>
        <img src="./tiniebla.svg" alt="Tiniebla Studio" width="220" height="70" />
        <span className="ac-lugar">San Martín de los Andes, Argentina</span>
      </a>
    </div>
  );
}
