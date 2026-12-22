import { toque } from '../util';

/** Campo numérico compacto con su unidad al lado. */
export function CampoNum({
  nombre,
  txt,
  onTxt,
  unidades,
  uni,
  onUni,
  calculado,
  mal,
  quitar,
}: {
  nombre: string;
  txt: string;
  onTxt: (s: string) => void;
  unidades: readonly string[];
  uni: number;
  onUni: (i: number) => void;
  /** El valor lo sacó la app: se muestra distinto y sin elegir unidad. */
  calculado?: boolean;
  mal?: boolean;
  quitar?: () => void;
}) {
  return (
    <div className={'cn' + (calculado ? ' calc' : '') + (mal ? ' mal' : '')}>
      <span className="cn-n">{nombre}</span>
      <input
        inputMode="decimal"
        autoComplete="off"
        value={txt}
        placeholder="—"
        aria-label={`${nombre} en ${unidades[uni]}`}
        aria-invalid={mal || undefined}
        enterKeyHint="done"
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => onTxt(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {calculado ? (
        <span className="cn-u">{unidades[uni]}</span>
      ) : (
        <div className="cn-seg" role="radiogroup" aria-label={`Unidad de ${nombre}`}>
          {unidades.map((u, i) => (
            <button key={u} type="button" role="radio" aria-checked={uni === i} className={uni === i ? 'on' : ''} onClick={() => { toque(); onUni(i); }}>
              {u}
            </button>
          ))}
        </div>
      )}
      {quitar && (
        <button type="button" className="cn-x" aria-label={`Quitar ${nombre}`} onClick={() => { toque(); quitar(); }}>
          ✕
        </button>
      )}
    </div>
  );
}
