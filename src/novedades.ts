/** Changelog que se muestra en "Acerca de". La primera entrada es la versión actual. */
export interface Version {
  v: string;
  fecha: string;
  cambios: string[];
}

export const NOVEDADES: Version[] = [
  {
    v: '1.2.0',
    fecha: '17/12/2026',
    cambios: [
      'Diseño nuevo: en la PC usa barra lateral y dos columnas (dibujo y datos a la izquierda, resultado a la derecha); en el celu sigue todo a mano del pulgar.',
      'Tutorial guiado la primera vez que la abrís; el botón ? de arriba lo repite para la pantalla en la que estés.',
      'Dibujos nuevos: resistencia con forma real y el valor de cada banda escrito abajo; capacitor con sombra y cada parte del código subrayada con su color.',
      'Resultado más claro: la unidad más cómoda va bien grande y las otras dos debajo; tocá cualquiera para copiarla.',
      'Resistencia: ayuda «¿Cómo se leen los colores?».',
    ],
  },
  {
    v: '1.1.0',
    fecha: '07/12/2026',
    cambios: [
      'Se actualiza sola: busca versión nueva al abrir, cada 3 horas y al volver a la app; avisa con las novedades y el botón «Actualizar Faraday Lab».',
      'Acerca de: botón «Buscar actualizaciones».',
      'Ícono nuevo para instalarla en el celu y acceso directo en el escritorio.',
    ],
  },
  {
    v: '1.0.0',
    fecha: '07/12/2026',
    cambios: [
      'Primera versión: pasa a la web la planilla CAPACITORES.xlsm.',
      'Capacitor: código impreso (104K, 2A473J, GY112J…) → pF, nF y µF, con tensión máxima y tolerancia.',
      'Resistencia: bandas de color → Ω, kΩ y MΩ, con tolerancia.',
      'Ω → colores: escribí el valor o usá ±1, 10, 100, 1k, 1M (mantené apretado para repetir).',
      'Recuerda lo último que cargaste y los códigos recientes; tocar un resultado lo copia.',
      'Se puede instalar en el celu como app (Agregar a pantalla de inicio).',
    ],
  },
];

export const VERSION = NOVEDADES[0].v;
