# Huayopata Viva · fase 1

## Propósito

Fortalecer la plataforma sin reemplazar sus experiencias, fuentes, rutas, base de datos, directorio, calendario o archivos audiovisuales. Base: main 2d7f9930004ee2190beb2c35dad40350219c7b89.

## Arquitectura objetivo

- `src/main.tsx`: selección de ruta, carga diferida de portada, calendario e historias, y recuperación ante fallos de carga.
- `src/lib/routes.ts`: resolución de rutas explícita y segura para GitHub Pages o un dominio raíz.
- `src/lib/supabase.ts`: cliente REST común de lectura pública, tiempo límite de 7 segundos y tablas permitidas.
- `src/lib/content-validation.ts`: validación de fichas, capítulos, URLs y coordenadas; solo campos de escena permitidos pasan a la interfaz.
- `src/lib/content.ts`: snapshot reactivo, deduplicación de solicitudes y transición atómica entre respaldo y contenido conectado. Los respaldos no se mutan.
- `src/topic-data.ts`: datos editoriales separados de la vista.
- `src/calendar/presentation.tsx` y `UpcomingCalendar.tsx`: elementos compartidos del calendario separados de la página completa.
- `src/design/tokens.css`: fundamentos semánticos comunes (color, tipografía, espacio, radios, foco, movimiento).
- `src/design/legacy.ts`: orden histórico de estilos preservado para evitar regresiones por code splitting. Los estilos del mapa continúan diferidos.
- `src/design/components.css`: refinamientos y primitivas compartidas. Esta es una normalización incremental, no un rediseño completo.

## Seguridad

- Vite 8.4.4 y source-map-js 1.3.0, con lockfile actualizado.
- Marcadores Leaflet construidos con DOM, clase de categoría permitida y texto seguro. El SVG procede de constantes internas.
- El servidor de desarrollo y la vista previa escuchan en localhost por defecto. Para pruebas en LAN se puede especificar explícitamente la IP de escucha.
- Los workflows de compilación y publicación exigen auditoría de dependencias, pruebas unitarias, build y prueba de navegador.
- No se han cambiado tablas, políticas RLS, claves ni contenido de Supabase. Antes de una futura fase de seguridad conviene validar los permisos reales de producción y diseñar una CSP compatible con todos los medios.

## Desarrollo y verificación

Usa Node.js 22.12 o superior (preferiblemente 22 LTS). En Windows PowerShell:

```powershell
npm ci
npm run audit:security
npm test
$env:BASE_PATH="/huayopata-viva/"
npm run build
npx playwright install chromium
npm run test:browser
npm run dev
```

La variable BASE_PATH debe ser "/" al desplegar en la raíz de un dominio propio. El smoke test espera un build configurado para GitHub Pages. Si se utiliza Chromium instalado por separado, puede configurarse CHROMIUM_EXECUTABLE.

## Fases posteriores

- Prerenderizado real, sitemap, URLs canónicas y esquema JSON-LD.
- Optimización de recursos multimedia y Core Web Vitals medidos.
- Restricciones adicionales de integridad y modelo editorial en Supabase.
- Atlas vivo, internacionalización y PWA.
- Consolidación progresiva de las 29 hojas CSS, con comparaciones visuales por pantalla.
