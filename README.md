# FARADIO · Capacitores

Calculadora de capacitores para el navegador, pensada para el celular. Replica la planilla `CAPACITORES.xlsm`:

- **Código** — código impreso (ej. `104K`, `2A473J`, `GY112J`) → valor en pF / nF / µF, tensión máxima y tolerancia. El prefijo de tensión se detecta solo (o se fuerza con Sí/No, como la casilla del Excel).
- **Colores** — bandas de color (1.ª, 2.ª, multiplicador, tolerancia) → valor.
- **A colores** — valor → bandas de color, con botones ±1, 10, 100, 1k, 1M pF (mantener apretado repite) y el código impreso equivalente.

Recuerda lo último que cargaste, guarda los códigos recientes, tocar un resultado lo copia, y el botón atrás del celu vuelve a la pestaña anterior.

## Desarrollo

```
npm install
npm run dev      # http://localhost:5180
npm run build    # genera dist/
```

Las tablas (tensiones, tolerancias, colores) están en `src/datos.ts`; las fórmulas en `src/logica.ts`.
