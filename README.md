# Faraday Lab

Calculadora de capacitores y resistencias para el navegador, pensada para el celular. Replica la planilla `CAPACITORES.xlsm`. Por **Tiniebla Studio**.

App: https://elulikk.github.io/faraday-lab/

- **Capacitor**: código impreso (ej. `104K`, `2A473J`, `GY112J`) → valor en pF / nF / µF, tensión máxima y tolerancia. El prefijo de tensión se detecta solo (o se fuerza con Sí/No, como la casilla del Excel).
- **Resistencia**: 4 o 5 bandas de color → Ω / kΩ / MΩ, tolerancia y entre qué valores tiene que medir.
- **Ω → colores**: valor → bandas de color, con botones ±1, 10, 100, 1k, 1M (mantener apretado repite) y el valor comercial más cercano (E12, E24, E96).
- **Taller**: código de resistencias SMD (3 y 4 cifras, R, EIA-96), ley de Ohm y serie/paralelo.

En la PC usa barra lateral y dos columnas; en el celu, barra de pestañas abajo. La primera vez arranca un tutorial guiado (`src/components/Tutorial.tsx`); el botón ? lo repite para cada pantalla.

Recuerda lo último que cargaste, guarda los códigos recientes, tocar un resultado lo copia, y el botón atrás del celu vuelve a la pestaña anterior. El botón (i) abre Acerca de con las novedades (`src/novedades.ts`).

## Actualizaciones (estilo ERIK)

Cada build publica `version.json` (versión, id de build y novedades). La app lo revisa al abrir, cada 3 horas y al volver a la pestaña; si hay otra versión, muestra el cartel con las novedades y el botón «Actualizar Faraday Lab», que baja la versión nueva completa y recién entonces recarga. Código: `src/actualizador.ts`.

Para sacar una versión: sumar la entrada arriba de todo en `src/novedades.ts`, subir `version` en `package.json` y `npm run publicar`.

Acceso directo de escritorio: Chrome en modo app con `icono/faraday-lab.ico`.

## Desarrollo

```
npm install
npm run dev      # http://localhost:5180
npm run build    # genera dist/
npm run publicar # sube dist/ a la rama gh-pages (GitHub Pages)
```

Las tablas (tensiones, tolerancias, colores) están en `src/datos.ts`; las fórmulas en `src/logica.ts` y `src/taller.ts`.

---

Tiniebla Studio · San Martín de los Andes, Argentina
