# P.H. Zaita View · Landing

Sitio estático de una sola página. HTML, CSS y JS puros, sin dependencias ni backend.

## Correr en local

Requiere Node 18 o superior.

```bash
npm run dev
```

Abre http://localhost:4321. El comando genera `dist/` y lo sirve. Si cambias algo, vuelve a correrlo.

## Cambiar datos y textos

Todo lo editable está en **`site.config.mjs`**: nombre del proyecto, contacto, textos, lugares cercanos, áreas, ingreso mínimo, imágenes y SEO. No hace falta tocar el HTML.

- **WhatsApp:** `contacto.whatsapp` lleva solo dígitos con código de país (ej. `50760000000`); `contacto.whatsappVisible` es el número como se muestra. Los mensajes prellenados están en `mensajeWhatsApp` (general), `mensajeTipo` (botón de cada apartamento) y `mensajeAsesor` (ingreso mínimo).
- **Instagram** (usuario sin `@`), **correo** y **ubicación** van en el mismo bloque.
- **Datos pendientes:** lo que siga entre corchetes (ej. `[INSTAGRAM]`) **no se publica**: su fila queda oculta hasta que lo completes y el build lo lista en consola. Para verlos en la página mientras tanto, pon `mostrarPendientes: true`.
- **Lugares cercanos:** `ubicacion.cercanias`. Cada lugar tiene nombre, distancia, ícono y dos puntos en porcentaje sobre la ilustración: `mapa` (dónde está su etiqueta, para resaltarla) y `foco` (dónde se centra la vista ampliada). Los cuatro de la franja de portada se eligen por nombre en `hero.destacados`.
- **Google Maps:** `ubicacion.googleMapsEmbedUrl` reemplaza la ilustración por un mapa (Google Maps → Compartir → Insertar un mapa → copia el `src`). `ubicacion.googleMapsUrl` agrega un enlace "Cómo llegar".
- **URL del sitio:** `seo.siteUrl`. Hace falta para el `canonical`, la imagen de Open Graph con URL absoluta y el `sitemap.xml`.
- **Áreas:** 66.70 m² y 68.20 m² se midieron del DWG y están **por confirmar** con el cuadro de áreas del arquitecto.
- El sitio **no muestra precios**: solo el ingreso mínimo.

## Imágenes

Los originales van en `assets/src/`. Para generar las versiones WebP + JPEG (varios anchos, hasta 2400 px para la vista ampliada, e imagen de Open Graph):

```bash
pip install Pillow
```

```bash
npm run images
```

Nombres esperados (`.jpg` o `.png`): `render-esquina`, `render-frontal`, `planta-tipo`, `tipo-a-plano`, `tipo-a-ubicacion`, `tipo-b-plano`, `tipo-b-ubicacion`, `mapa-entorno`. La captura `calle-plaza-villa-zaita` es opcional: sin ella, la franja "Tu día a día, más cerca" se muestra solo con texto. Mapa y planos se amplían al tocarlos, con zoom.

Si cambias la ilustración del mapa por otra con distinta composición, actualiza los puntos `mapa` y `foco` de cada lugar.

## Fuentes

Marcellus y DM Sans se sirven desde `public/fonts` (licencia OFL incluida), sin depender de servicios externos. Si no cargan, la página recurre sola a Google Fonts.

Para una vista previa donde no se puedan subir archivos de fuentes, `node build.mjs --fuentes=google --out=.artefacto` genera una variante que las toma de Google Fonts.

## Desplegar

- **Netlify:** conecta el repositorio. `netlify.toml` ya define `npm run build`, la carpeta `dist` y la caché.
- **Vercel:** importa el repositorio. `vercel.json` ya define lo mismo.
- **Manual:** ejecuta `npm run build` y sube el contenido de `dist/` a cualquier hosting estático.

Al publicar, define `seo.siteUrl` y vuelve a generar. Las imágenes tienen un día de caché: si reemplazas una con el mismo nombre, los visitantes frecuentes la verán actualizada en ese plazo.

## Estructura

```
site.config.mjs          ← datos editables
build.mjs                ← genera dist/ (HTML con estilos incrustados, robots.txt, sitemap.xml)
src/styles.css, main.js  ← estilos y comportamiento
src/images.json          ← manifiesto de imágenes (lo escribe tools/optimize_images.py)
public/                  ← favicon, fuentes e imágenes optimizadas
assets/src/              ← imágenes originales
tools/optimize_images.py
serve.mjs                ← servidor local
```
