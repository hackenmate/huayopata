# Movimiento en Huayopata Viva

- GSAP Core proporciona transiciones y easing. GSAP React controla el ciclo de vida mediante useGSAP, alcance por referencia y limpieza.
- GSAP Timeline coordina los fondos, el título, la descripción y las acciones de cada historia.
- Cada historia mantiene su póster durante la carga del video. Solo se monta el video de la historia activa.
- Las fichas del catálogo aparecen en grupos de hasta seis; las búsquedas siguen respondiendo directamente. Se conserva el diálogo nativo y su navegación de teclado.
- Se respeta prefers-reduced-motion. No se ejecuta una transición si la pestaña comienza oculta. Los videos se pausan mientras la pestaña está oculta o si el usuario los pausa.
- Los efectos usan principalmente opacidad y transformaciones, eliminando los estilos temporales al finalizar.
- Las transiciones no cambian rutas, fuentes, registros ni identidad cromática.

## Verificación

```bash
npm ci
BASE_PATH=/huayopata/ npm run build
npm test
npx playwright install chromium
npm run test:motion
```

La prueba de movimiento usa un servidor de prueba local y bloquea servicios externos deliberadamente para comprobar que los pósteres y el catálogo sigan disponibles cuando no hay conexión externa. GitHub Actions compila, prueba y publica el resultado desde `source/dist`.

Referencias: https://github.com/greensock/gsap-skills
