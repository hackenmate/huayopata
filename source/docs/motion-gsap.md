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

## Revisión cinematográfica — 20 de diciembre de 2026

Se comprobó directamente la respuesta de la API pública de capítulos y se descargaron las diez variantes del bucket publicado. Todas devolvieron HTTP 200, tipo video/mp4 y pista de video H.264. Se extrajeron fotogramas de control y se verificó la decodificación. No se modificó el contenido del bucket.

| Capítulo | Duración | Escritorio | Móvil |
|---|---:|---:|---:|
| Huayopata | 10 s | 1280×720 / 3,93 MB | 404×720 / 0,86 MB |
| Té | 9 s | 1280×720 / 3,85 MB | 404×720 / 1,07 MB |
| Café | 10 s | 1280×720 / 3,72 MB | 854×480 / 2,12 MB |
| Wamanmarka | 10 s | 1280×720 / 2,88 MB | 854×480 / 1,20 MB |
| Comunidades | 10 s | 1280×720 / 2,51 MB | 404×720 / 0,64 MB |

Los videos no tienen pista de audio. La portada identifica el material como ilustrativo; la autoría, fidelidad y autorización de las grabaciones aún requieren documentación. El video inicial muestra una plaza, por lo que la primera escena se denomina Huayopata sin atribuir la filmación al sector Abra Málaga. La ruta del sector sigue disponible. Se igualó la dirección de respaldo de Wamanmarka al bucket público, evitando la copia de 14,56 MB del CDN original con audio.

La portada emplea una composición de una pantalla, indicador de capítulo, transición GSAP de foto, título y acciones y revelado del film cuando la reproducción empieza. Se prueba el formato preferido según el ancho, con retorno a la otra codificación en caso de error o 14 segundos sin comenzar. Nunca se oculta la imagen local. Pausar no impide navegar; el reproductor de pantalla amplia detiene el fondo. No hay avance automático de historias.

`npm run test:videos` comprueba el avance real del tiempo del video, las dimensiones y la codificación elegida a 1440 y 390 px con las fuentes públicas, así como pausa, reanudación y visor. Su resultado depende de la conectividad de terceros. Las pruebas sin red son independientes.

## Interacción directa

La portada ya no duplica el video en un visor ni presenta botones visibles de reproducción o flechas de capítulos. El área del fondo es un control transparente accesible por clic, toque, Enter o Espacio. Las tarjetas y enlaces tienen prioridad sobre el fondo y no cambian el estado de reproducción. Se conserva la preferencia de pausa, el movimiento reducido y el respaldo de imagen. Los videos nativos dentro de los capítulos y el archivo usan la misma acción directa; los reproductores documentales de YouTube y Vimeo mantienen sus controles propios.
