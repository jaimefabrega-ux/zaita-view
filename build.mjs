// Genera dist/ a partir de site.config.mjs + src/. Sin dependencias.
// Uso: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import config from "./site.config.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
// Opciones: --out=<carpeta> (por defecto dist) y --fuentes=google (usa Google Fonts en lugar de
// los archivos de public/fonts; útil para vistas previas donde no se pueden subir fuentes).
const arg = (name, fallback) => (process.argv.find((a) => a.startsWith(`--${name}=`)) ?? "").split("=")[1] || fallback;
const DIST = join(ROOT, arg("out", "dist"));
const FUENTES_GOOGLE = arg("fuentes", "propias") === "google";
const images = JSON.parse(readFileSync(join(ROOT, "src/images.json"), "utf8"));

// ---------- utilidades ----------
const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const isPlaceholder = (v) => !v || /^\[.*\]$/.test(String(v).trim());
const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// "66.70 m²" con espacio duro, para que la unidad no quede sola en otra línea.
const m2 = (area) => `<span class="nowrap">${esc(area)}&nbsp;<span class="unit">m²</span></span>`;

const c = config;
const k = c.contacto;
const warnings = [];

const waNumber = isPlaceholder(k.whatsapp) ? "" : String(k.whatsapp).replace(/\D/g, "");
const waLink = (msg) => `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
const waAttrs = (msg) => `href="${esc(waLink(msg))}" target="_blank" rel="noopener"`;
const igUser = isPlaceholder(k.instagram) ? "" : k.instagram.replace(/^@/, "");
const igLink = igUser ? `https://instagram.com/${igUser}` : "";
const mailLink = isPlaceholder(k.correo) ? "" : `mailto:${k.correo}`;

// ---------- imágenes ----------
const has = (img) => Boolean(img && images[img.src]);
const largest = (img, ext = "jpg") => `img/${img.src}-${images[img.src].widths.at(-1)}.${ext}`;

/** <picture> con WebP + JPEG, srcset, width/height y lazy-loading. */
function picture(img, { sizes = "100vw", className = "", eager = false } = {}) {
  const meta = images[img.src];
  if (!meta) return "";
  const set = (ext) => meta.widths.map((w) => `img/${img.src}-${w}.${ext} ${w}w`).join(", ");
  const fallbackW = meta.widths.find((w) => w >= 800) ?? meta.widths.at(-1);
  const loading = eager ? `fetchpriority="high" decoding="async"` : `loading="lazy" decoding="async"`;
  return `<picture${className ? ` class="${className}"` : ""}>
      <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
      <img src="img/${img.src}-${fallbackW}.jpg" srcset="${set("jpg")}" sizes="${sizes}" width="${meta.width}" height="${meta.height}" alt="${esc(img.alt)}" ${loading}>
    </picture>`;
}

const pct = (pair) => (Array.isArray(pair) && pair.length === 2 ? `${pair[0]},${pair[1]}` : "");

/**
 * Imagen ampliable: la imagen queda accesible con su alt y, encima, un enlace
 * que abre la vista ampliada (sin JavaScript abre el archivo grande).
 */
function zoomable(img, { sizes, id, title, focus, chip = "icon", className = "" }) {
  const meta = images[img.src];
  if (!meta) return "";
  return `<div class="zoomable ${className}"${id ? ` data-zoom-id="${id}"` : ""} data-zoom-title="${esc(title)}" data-zoom-w="${meta.widths.at(-1)}"${focus ? ` data-zoom-focus="${pct(focus)}"` : ""}>
      ${picture(img, { sizes })}
      <a class="zoom-link" href="${largest(img)}" target="_blank" rel="noopener" data-zoom aria-label="Ampliar: ${esc(title)}">
        <span class="zoom-chip zoom-chip-${chip}" aria-hidden="true">${ui.expand}${chip === "label" ? "<span>Ampliar</span>" : ""}</span>
      </a>
    </div>`;
}

const label = (text, extra = "") => `<p class="label ${extra}">${esc(text)}</p>`;

// ---------- iconos (SVG inline, decorativos) ----------
const svg = (body, size = 24, extra = "") =>
  `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"${extra}>${body}</svg>`;

const waIcon = `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.93 9.93 0 1 0 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.07.89.9-2.99-.2-.31a8.2 8.2 0 1 1 6.86 3.74Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22a7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.22-.17-.47-.29Z"/></svg>`;

const ui = {
  expand: svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', 18),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  up: svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 16),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 22),
  minus: svg('<path d="M5 12h14"/>', 22),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 22),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>', 18),
  tap: svg('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a5 5 0 0 1-4-2L5 15.5a1.4 1.4 0 0 1 2.2-1.7L9 15.5V11"/>', 18),
};

// Lugares cercanos
const PLACE_ICONS = {
  metro: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="14" r=".6"/><circle cx="15" cy="14" r=".6"/>',
  plaza: '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  super: '<path d="M3 4h2.5l2.2 11h10.6L20.5 7H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  escuela: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  parque: '<path d="M12 3a6 6 0 0 0-5.5 8.4A4 4 0 0 0 9 18h6a4 4 0 0 0 2.5-6.6A6 6 0 0 0 12 3Z"/><path d="M12 11v10"/>',
  via: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>',
};
const placeIcon = (key) => svg(PLACE_ICONS[key] || PLACE_ICONS.plaza, 20);

// Áreas de planta baja
const AMENITY_ICONS = {
  lobby: '<path d="M4 21h16M7 21V4h10v17"/><path d="M10 4v17"/><circle cx="14.2" cy="12.5" r=".7" fill="currentColor" stroke="none"/>',
  estacionamiento: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M10 16.5V7.5h2.9a2.6 2.6 0 0 1 0 5.2H10"/>',
  mascota: '<circle cx="6.8" cy="10.4" r="1.6"/><circle cx="10.2" cy="6.6" r="1.6"/><circle cx="13.8" cy="6.6" r="1.6"/><circle cx="17.2" cy="10.4" r="1.6"/><path d="M12 12.4c-2.5 0-4.6 2.2-4.6 4.2 0 1.4 1.1 2.4 2.4 2.4.9 0 1.5-.5 2.2-.5s1.3.5 2.2.5c1.3 0 2.4-1 2.4-2.4 0-2-2.1-4.2-4.6-4.2Z"/>',
  seguridad: '<path d="M12 3 5 6v5.4c0 4.3 2.9 7.7 7 9.6 4.1-1.9 7-5.3 7-9.6V6l-7-3Z"/><path d="m9 12 2.2 2.2 3.9-4.2"/>',
};
const amenityIcon = (key) => svg(AMENITY_ICONS[key] || AMENITY_ICONS.lobby, 34);

// ---------- navegación ----------
const nav = [
  ["ubicacion", "Ubicación"],
  ["proyecto", "El proyecto"],
  ["apartamentos", "Apartamentos"],
  ["ingreso", "Ingreso mínimo"],
  ["contacto", "Contacto"],
];
const navLinks = (attr = "") => nav.map(([id, t]) => `<li><a href="#${id}"${attr}>${t}</a></li>`).join("\n        ");

const header = `
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="wordmark" href="#inicio" aria-label="${esc(c.nombre)}, ir al inicio">${esc(c.marca)}</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle>
      <span class="sr-only" data-menu-label>Abrir menú</span><span class="menu-bars" aria-hidden="true"></span>
    </button>
    <nav class="site-nav" id="menu" aria-label="Principal" data-menu>
      <ul>
        ${navLinks(" data-nav")}
      </ul>
      <a class="btn btn-arena btn-sm nav-cta" ${waAttrs(k.mensajeWhatsApp)}>Agenda tu visita</a>
      <p class="nav-meta">${waNumber ? `<a ${waAttrs(k.mensajeWhatsApp)}>WhatsApp ${esc(k.whatsappVisible)}</a>` : ""}<span>${esc(k.ubicacion)}</span></p>
    </nav>
  </div>
</header>`;

// ---------- hero ----------
const u = c.ubicacion;
const cercanias = u.cercanias || [];
const destacados = (c.hero.destacados || [])
  .map((n) => {
    const p = cercanias.find((x) => x.nombre === n);
    if (!p) warnings.push(`hero.destacados: no existe "${n}" en ubicacion.cercanias`);
    return p;
  })
  .filter(Boolean);
const subParts = String(c.hero.subtitulo).split(/\s*·\s*/);

const hero = `
<section class="hero" id="inicio" aria-labelledby="hero-title">
  ${picture(c.imagenes.esquina, { className: "hero-bg", eager: true, sizes: "max(100vw, 81vh)" })}
  <div class="hero-overlay" aria-hidden="true"></div>
  <div class="container hero-content">
    <h1 id="hero-title" class="hero-h1">
      <span class="hero-label hero-anim" style="--i:0">${esc(c.hero.etiqueta)}</span>
      <span class="hero-title hero-anim" style="--i:1">${esc(c.hero.titulo)}</span>
    </h1>
    <span class="rule rule-center hero-anim" style="--i:2" aria-hidden="true"></span>
    <p class="hero-sub hero-anim" style="--i:3">${subParts.map((p) => `<span class="part">${esc(p)}</span>`).join('<span class="sep"> · </span>')}</p>
    <div class="hero-actions hero-anim" style="--i:4">
      <a class="btn btn-arena" ${waAttrs(k.mensajeWhatsApp)}>${waIcon}<span>Agenda tu visita</span></a>
      <a class="btn btn-outline-light" href="#apartamentos">Ver apartamentos</a>
    </div>
  </div>
  ${
    destacados.length
      ? `<div class="hero-facts hero-anim" style="--i:6">
    <ul class="container" aria-label="Ubicación del proyecto">
      ${destacados.map((p) => `<li><span class="fact-k">${esc(p.nombre)}</span><span class="fact-v">${esc(p.distancia)}</span></li>`).join("\n      ")}
    </ul>
  </div>`
      : ""
  }
</section>`;

// ---------- ubicación ----------
const mapIsImage = !u.googleMapsEmbedUrl && has(c.imagenes.mapa);
const proyectoPunto = u.proyectoEnMapa || {};
const mapTitle = `Entorno de ${c.nombre}`;

const mapaMedia = u.googleMapsEmbedUrl
  ? `<iframe src="${esc(u.googleMapsEmbedUrl)}" title="Mapa de ubicación de ${esc(c.nombre)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
  : mapIsImage
    ? `${zoomable(c.imagenes.mapa, {
        // En pantallas angostas se declara un ancho menor para no descargar de más:
        // el detalle se ve en la vista ampliada.
        sizes: "(min-width: 1248px) 1152px, (min-width: 700px) 94vw, 60vw",
        id: "mapa",
        title: mapTitle,
        focus: proyectoPunto.foco,
        chip: "label",
      })}
      <div class="map-marks" aria-hidden="true">
        ${proyectoPunto.mapa ? `<span class="map-pulse" style="--x:${proyectoPunto.mapa[0]}%;--y:${proyectoPunto.mapa[1]}%"></span>` : ""}
        ${cercanias.map((p, i) => (p.mapa ? `<span class="map-ring" data-ring="${i}" style="--x:${p.mapa[0]}%;--y:${p.mapa[1]}%"></span>` : "")).join("")}
      </div>`
    : "";

const cercaInner = (p) =>
  `<span class="cerca-ico">${placeIcon(p.icono)}</span><span class="cerca-nombre">${esc(p.nombre)}</span><span class="cerca-dist">${esc(p.distancia)}</span>`;
const cercaItem = (p, i) =>
  mapIsImage && p.mapa
    ? `<li><a class="cerca" href="${largest(c.imagenes.mapa)}" target="_blank" rel="noopener" data-zoom data-zoom-ref="mapa" data-place="${i}" data-zoom-focus="${pct(p.foco || p.mapa)}" data-zoom-ring="${pct(p.mapa)}">${cercaInner(p)}<span class="sr-only">. Ver en el mapa</span></a></li>`
    : `<li><div class="cerca">${cercaInner(p)}</div></li>`;

const hl = String(u.destacadoValor).match(/^(\d+[.,]?\d*)\s*(.*)$/);
const highlightValue = hl
  ? `<span class="hl-num">${esc(hl[1])}</span> <span class="hl-unit">${esc(hl[2])}</span>`
  : `<span class="hl-unit">${esc(u.destacadoValor)}</span>`;

const calleConFoto = has(c.imagenes.calle);
const calleTexto = `
      <h2 id="calle-title">${esc(u.calle.titulo)}</h2>
      <span class="rule${calleConFoto ? "" : " rule-center"}" aria-hidden="true"></span>
      <p class="lead">${esc(u.calle.subtitulo)}</p>
      <p class="calle-cierre">${esc(u.calle.cierre)}</p>
      <a class="btn btn-outline-light" ${waAttrs(k.mensajeWhatsApp)}>${waIcon}<span>Agenda tu visita</span></a>`;

const ubicacion = `
<section class="section bg-crema ubic" id="ubicacion" data-spy="ubicacion" aria-labelledby="ubicacion-title">
  <div class="container">
    <div class="sec-head sec-split">
      <div class="reveal">
        ${label("Ubicación")}
        <h2 id="ubicacion-title">${esc(u.titulo)}</h2>
        <span class="rule" aria-hidden="true"></span>
      </div>
      <div class="reveal" style="--i:1">
        <p class="lead">${esc(u.texto)}</p>
        ${u.googleMapsUrl ? `<a class="link-arrow" href="${esc(u.googleMapsUrl)}" target="_blank" rel="noopener">${ui.pin}<span>Cómo llegar</span></a>` : ""}
      </div>
    </div>
  </div>
  ${
    mapaMedia
      ? `<figure class="map-figure reveal">
    <!-- Contenedor del mapa: con googleMapsEmbedUrl en site.config.mjs se muestra un iframe en lugar de la imagen. -->
    <div class="map-embed" data-map-embed>${mapaMedia}</div>
    <figcaption>
      ${mapIsImage ? `<a class="btn btn-outline-dark btn-sm map-open" href="${largest(c.imagenes.mapa)}" target="_blank" rel="noopener" data-zoom data-zoom-ref="mapa">${ui.expand}<span>Ampliar mapa</span></a>` : ""}
      <span class="map-note">${esc(u.pieMapa)}</span>
    </figcaption>
  </figure>`
      : ""
  }
  <div class="container ubic-body">
    <div class="highlight reveal">
      <div class="highlight-main">
        <p class="highlight-value">${highlightValue}</p>
        <p class="highlight-text">${esc(u.destacadoTexto)}</p>
      </div>
      <p class="highlight-note">${esc(u.nota)}</p>
    </div>
    <div class="reveal" style="--i:1">
      ${mapIsImage ? `<p class="cerca-hint">${ui.tap}<span class="hint-touch">Toca un lugar para verlo en el mapa</span><span class="hint-mouse">Elige un lugar para verlo en el mapa</span></p>` : ""}
      <ul class="cercanias" aria-label="Lugares cercanos">
        ${cercanias.map(cercaItem).join("\n        ")}
      </ul>
    </div>
  </div>
</section>

<section class="bg-salvia calle${calleConFoto ? " calle-foto" : ""}" data-spy="ubicacion" aria-labelledby="calle-title">
  <div class="container calle-grid">
    ${calleConFoto ? `<div class="calle-media reveal">${picture(c.imagenes.calle, { sizes: "(min-width: 960px) 58vw, 100vw" })}</div>` : ""}
    <div class="calle-text reveal">${calleTexto}
    </div>
  </div>
</section>`;

// ---------- el proyecto ----------
const proyecto = `
<section class="section bg-crema proyecto" id="proyecto" data-spy="proyecto" aria-labelledby="proyecto-title">
  <div class="container">
    <div class="sec-head sec-split">
      <div class="reveal">
        ${label("El proyecto")}
        <h2 id="proyecto-title">${esc(c.proyecto.titulo)}</h2>
        <span class="rule" aria-hidden="true"></span>
      </div>
      <p class="lead reveal" style="--i:1">${esc(c.proyecto.texto)}</p>
    </div>
    <figure class="render reveal">
      ${picture(c.imagenes.frontal, { sizes: "(min-width: 1248px) 1152px, 100vw" })}
      ${c.proyecto.leyendaRender ? `<figcaption>${esc(c.proyecto.leyendaRender)}</figcaption>` : ""}
    </figure>
  </div>
</section>`;

// Diseño y planta baja: solo texto e iconos (las fotos de fachada se limitan a portada y "El proyecto").
const amenidad = (item, i) => {
  const it = typeof item === "string" ? { texto: item } : item;
  return `<li style="--i:${i}">${amenityIcon(it.icono)}<span>${esc(it.texto)}</span></li>`;
};
const diseno = `
<section class="section bg-deep" id="diseno" data-spy="proyecto" aria-label="Diseño y planta baja">
  <div class="container duo-grid">
    <div class="reveal">
      ${label("Diseño", "on-deep")}
      <h2 id="diseno-title">${esc(c.diseno.titulo)}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="lead">${esc(c.diseno.texto)}</p>
    </div>
    <div class="reveal" id="planta-baja" style="--i:1">
      ${label("Planta baja", "on-deep")}
      <h2 id="pb-title">${esc(c.plantaBaja.titulo)}</h2>
      <ul class="amenidades">
        ${c.plantaBaja.lista.map(amenidad).join("\n        ")}
      </ul>
    </div>
  </div>
</section>`;

// ---------- apartamentos ----------
const tipoCard = (t, i) => {
  const im = c.imagenes.tipos[t.id];
  const datos = [...String(t.resumen).split(/\s*·\s*/).map(esc), m2(t.area)];
  return `
      <article class="tipo-card tipo-${t.color} reveal" style="--i:${i}" aria-labelledby="tipo-${t.id}-title">
        <header class="tipo-head">
          <p class="label">Apartamento <span class="tipo-tag"><span class="swatch swatch-${t.color}" aria-hidden="true"></span>${esc(t.ubicacion)}</span></p>
          <h3 id="tipo-${t.id}-title">${esc(t.nombre)}</h3>
          <p class="tipo-data">${datos.map((x) => `<span>${x}</span>`).join('<span class="dot" aria-hidden="true"> · </span>')}</p>
          <p class="tipo-desc">${esc(t.descripcion)}</p>
        </header>
        <div class="tipo-plan">${zoomable(im.plano, { sizes: "(min-width: 960px) 520px, 88vw", title: `Plano del apartamento ${t.nombre}` })}</div>
        <div class="tipo-ubic">
          <p class="label">Ubicación en planta</p>
          ${zoomable(im.ubicacion, { sizes: "(min-width: 960px) 520px, 88vw", title: `${t.nombre} en la planta tipo` })}
        </div>
        ${waNumber ? `<a class="btn btn-outline-dark btn-block" ${waAttrs(String(k.mensajeTipo || k.mensajeWhatsApp).replace("{tipo}", t.nombre))}>${waIcon}<span>Consultar ${esc(t.nombre)}</span></a>` : ""}
      </article>`;
};

const apartamentos = `
<section class="section bg-crema" id="apartamentos" data-spy="apartamentos" aria-labelledby="apt-title">
  <div class="container">
    <div class="sec-head reveal">
      ${label(c.plantaTipo.etiqueta)}
      <h2 id="apt-title">${esc(c.plantaTipo.titulo)}</h2>
      <span class="rule" aria-hidden="true"></span>
    </div>
    <figure class="planta reveal">
      ${zoomable(c.imagenes.plantaTipo, { sizes: "(min-width: 1248px) 1152px, 100vw", title: `Planta tipo de ${c.nombre}`, className: "planta-img" })}
      <figcaption>
        <ul class="legend">
          ${c.tipos
            .map(
              (t) => `<li><span class="swatch swatch-${t.color}" aria-hidden="true"></span><span><strong>${esc(t.nombre)}</strong> · ${esc(upperFirst(t.ubicacion.toLowerCase()))} · ${t.porPiso} por piso · ${m2(t.area)}</span></li>`
            )
            .join("\n          ")}
        </ul>
      </figcaption>
    </figure>
    <div class="tipos-grid">
      ${c.tipos.map(tipoCard).join("\n")}
    </div>
  </div>
</section>`;

// ---------- ingreso mínimo ----------
const im = c.ingresoMinimo;
const ingreso = `
<section class="section bg-salvia" id="ingreso" data-spy="ingreso" aria-labelledby="ingreso-title">
  <div class="container narrow">
    <div class="ingreso-card reveal">
      <h2 id="ingreso-title" class="label-title">${esc(im.etiqueta)}</h2>
      <p class="ingreso-valor">${esc(im.valor)}</p>
    </div>
    <div class="table-wrap reveal">
      <table class="tabla">
        <caption class="sr-only">Tipologías de ${esc(c.nombre)}</caption>
        <thead><tr><th scope="col">Tipo</th><th scope="col">Descripción</th><th scope="col">Área</th><th scope="col">Unidades</th></tr></thead>
        <tbody>
          ${c.tipos
            .map(
              (t) => `<tr><th scope="row">${esc(t.nombre)}</th><td>${esc(t.descripcionCorta)}</td><td>${m2(t.area)}</td><td>${t.unidades}</td></tr>`
            )
            .join("\n          ")}
        </tbody>
      </table>
    </div>
    <div class="ingreso-foot reveal">
      <p class="fineprint">${esc(im.nota)}</p>
      ${waNumber && im.boton ? `<a class="btn btn-outline-light" ${waAttrs(k.mensajeAsesor || k.mensajeWhatsApp)}>${waIcon}<span>${esc(im.boton)}</span></a>` : ""}
    </div>
  </div>
</section>`;

// ---------- contacto ----------
// Un dato pendiente (entre corchetes) no se publica salvo que mostrarPendientes sea true.
const contactRows = [
  ["WhatsApp", k.whatsappVisible, waNumber ? waLink(k.mensajeWhatsApp) : "", isPlaceholder(k.whatsapp)],
  ["Instagram", igUser ? `@${igUser}` : k.instagram, igLink, isPlaceholder(k.instagram)],
  ["Correo", k.correo, mailLink, isPlaceholder(k.correo)],
  ["Ubicación", k.ubicacion, "", isPlaceholder(k.ubicacion)],
].filter(([, , , pending]) => c.mostrarPendientes || !pending);

const contactList = () => `<dl class="contact-list">
        ${contactRows
          .map(
            ([t, v, href]) =>
              `<div><dt>${t}</dt><dd>${href ? `<a href="${esc(href)}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(v)}</a>` : esc(v)}</dd></div>`
          )
          .join("\n        ")}
      </dl>`;

const contacto = `
<section class="section bg-deep contacto" id="contacto" data-spy="contacto" aria-labelledby="contacto-title">
  <div class="container contacto-grid">
    <div class="contacto-intro reveal">
      ${label(c.marca, "on-deep")}
      <h2 id="contacto-title">${esc(c.contactoSeccion.titulo)}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="lead">${esc(c.contactoSeccion.texto)}</p>
    </div>
    <div class="form-panel reveal" style="--i:1">
      <form class="form" data-wa-form${waNumber ? ` action="https://wa.me/${waNumber}" method="get" target="_blank" rel="noopener"` : ""}>
        <div class="field">
          <label for="f-nombre">Nombre</label>
          <input id="f-nombre" name="nombre" type="text" autocomplete="name" required aria-describedby="e-nombre">
          <p class="field-error" id="e-nombre" hidden></p>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="f-telefono">Teléfono</label>
            <input id="f-telefono" name="telefono" type="tel" autocomplete="tel" inputmode="tel" required aria-describedby="e-telefono">
            <p class="field-error" id="e-telefono" hidden></p>
          </div>
          <div class="field">
            <label for="f-correo">Correo <span class="opt">(opcional)</span></label>
            <input id="f-correo" name="correo" type="email" autocomplete="email" inputmode="email" aria-describedby="e-correo">
            <p class="field-error" id="e-correo" hidden></p>
          </div>
        </div>
        <div class="field">
          <label for="f-interes">Me interesa</label>
          <select id="f-interes" name="interes">
            ${c.tipos.map((t) => `<option>${esc(t.nombre)}</option>`).join("")}
            <option selected>Ambos</option>
          </select>
        </div>
        <div class="field">
          <label for="f-mensaje">Mensaje <span class="opt">(opcional)</span></label>
          <textarea id="f-mensaje" name="text" rows="3"></textarea>
        </div>
        <p class="form-error" role="alert" data-form-error hidden></p>
        <button class="btn btn-arena btn-block" type="submit">${waIcon}<span>Enviar por WhatsApp</span></button>
        <p class="form-note" data-form-note>Al enviar se abrirá WhatsApp con tu mensaje listo.</p>
        <p class="form-ok" role="status" data-form-ok hidden>Abrimos WhatsApp con tu mensaje listo para enviar. Si no se abrió, <a href="#" target="_blank" rel="noopener" data-form-ok-link>ábrelo aquí</a>.</p>
      </form>
    </div>
    <aside class="contacto-aside reveal" aria-label="Datos de contacto">
      ${contactList()}
    </aside>
  </div>
</section>`;

// ---------- footer ----------
const footer = `
<footer class="site-footer">
  <div class="container footer-top">
    <div class="footer-brand">
      <p class="wordmark wordmark-footer">${esc(c.marca)}</p>
      <p class="footer-place">${esc(k.ubicacion)}</p>
    </div>
    <nav class="footer-nav" aria-label="Secciones">
      <ul>
        ${navLinks()}
      </ul>
    </nav>
    <dl class="footer-contact">
      ${contactRows
        .filter(([t]) => t !== "Ubicación")
        .map(([t, v, href]) => `<div><dt>${t}</dt><dd>${href ? `<a href="${esc(href)}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(v)}</a>` : esc(v)}</dd></div>`)
        .join("\n      ")}
    </dl>
  </div>
  <div class="container footer-bottom">
    <p class="footer-legal">${esc(c.avisoLegal)}</p>
    <p class="footer-copy"><span>© ${new Date().getFullYear()} ${esc(c.nombre)}</span><a class="to-top" href="#inicio">${ui.up}<span>Volver arriba</span></a></p>
  </div>
</footer>
${waNumber ? `<a class="wa-float" ${waAttrs(k.mensajeWhatsApp)} aria-label="Escríbenos por WhatsApp" data-wa-float>${waIcon}</a>` : ""}`;

// ---------- vista ampliada (mapa y planos) ----------
const lightbox = `
<dialog class="lightbox" data-lightbox aria-labelledby="lb-title">
  <div class="lb-bar">
    <p class="lb-heading" id="lb-title"><span class="lb-title" data-lb-title></span><span class="lb-sub" data-lb-sub hidden></span></p>
    <button type="button" class="lb-btn" data-lb-close aria-label="Cerrar vista ampliada">${ui.close}</button>
  </div>
  <div class="lb-stage" data-lb-stage tabindex="0" role="group" aria-label="Imagen ampliada. Desliza para recorrerla.">
    <div class="lb-frame" data-lb-frame></div>
  </div>
  <div class="lb-pos" data-lb-bar aria-hidden="true" hidden><span data-lb-thumb></span></div>
  <div class="lb-tools">
    <button type="button" class="lb-btn" data-lb-out aria-label="Alejar">${ui.minus}</button>
    <button type="button" class="lb-btn" data-lb-in aria-label="Acercar">${ui.plus}</button>
    <p class="lb-hint"><span class="hint-touch">Desliza para recorrer. Pellizca o usa + y − para acercar.</span><span class="hint-mouse">Arrastra para recorrer. Usa la rueda o + y − para acercar.</span></p>
  </div>
</dialog>`;

// ---------- documento ----------
const s = c.seo;
const siteUrl = isPlaceholder(s.siteUrl) ? "" : s.siteUrl.replace(/\/$/, "");
const absolute = (p) => (siteUrl ? siteUrl + p : p.replace(/^\//, ""));
const clientConfig = { whatsapp: waNumber, mensaje: k.mensajeWhatsApp };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: c.nombre,
  description: s.description,
  address: {
    "@type": "PostalAddress",
    addressLocality: String(k.ubicacion).split(",")[0].trim(),
    addressCountry: (s.locale.split("_")[1] || "PA").toUpperCase(),
  },
  ...(waNumber ? { telephone: `+${waNumber}` } : {}),
  ...(siteUrl ? { url: `${siteUrl}/`, image: absolute(s.ogImage) } : {}),
};

const heroMeta = images[c.imagenes.esquina.src];

// Fuentes propias (public/fonts). Si alguna no carga en el entorno donde se abre la página,
// se recurre a la hoja de Google Fonts con las mismas familias.
const FONT_FILES = ["marcellus-latin.woff2", "dm-sans-latin.woff2"];
const GOOGLE_FONTS = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=Marcellus&display=swap";
const headScript = `(function(d){d.documentElement.classList.add("js");var done=false;function fb(){if(done)return;done=true;var s=d.getElementById("fuentes");if(s)s.parentNode.removeChild(s);var l=d.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(GOOGLE_FONTS)};d.head.appendChild(l)}var ls=d.querySelectorAll("link[data-font]");for(var i=0;i<ls.length;i++)ls[i].addEventListener("error",fb);addEventListener("load",function(){if(!d.fonts||!d.fonts.ready)return;d.fonts.ready.then(function(){d.fonts.forEach(function(f){if(f.status==="error")fb()})})})})(document)`;

// Minificador conservador (ver más abajo cómo se separan las reglas de fuentes): quita comentarios y espacios sobrantes sin tocar cadenas ni selectores.
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/("(?:[^"\\]|\\.)*")/)
    .map((part, i) => (i % 2 ? part : part
      .replace(/\s+/g, " ")
      .replace(/ ?([{};]) ?/g, "$1")
      .replace(/: /g, ":")
      .replace(/, /g, ",")
      .replace(/;}/g, "}")))
    .join("")
    .trim();
}
// Las reglas @font-face van en su propio <style>: si las fuentes propias fallan, se retira ese bloque
// para que las de Google Fonts tomen su lugar sin ambigüedad.
const allCss = minifyCss(readFileSync(join(ROOT, "src", "styles.css"), "utf8"));
const fontCss = (allCss.match(/@font-face\{[^}]*\}/g) ?? []).join("");
const pageCss = allCss.replace(/@font-face\{[^}]*\}/g, "");
const fontLinks = FUENTES_GOOGLE
  ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="${GOOGLE_FONTS.replace(/&/g, "&amp;")}">`
  : FONT_FILES.map((f) => `<link rel="preload" as="font" type="font/woff2" href="fonts/${f}" crossorigin data-font>`).join("\n");
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.title)}</title>
<meta name="claude:search" content="Landing de venta de P.H. Zaita View, edificio residencial de apartamentos de dos recámaras en Villa Zaita, Panamá. Muestra la ubicación con un mapa ilustrado ampliable y la lista de lugares cercanos, dos renders de la fachada, áreas de planta baja, planos ampliables de la planta tipo y de las tipologías A y B, el ingreso mínimo y un formulario que abre WhatsApp. Estilo inmobiliario premium en verde salvia, verde profundo, crema y arena.">
<meta name="description" content="${esc(s.description)}">
<meta name="theme-color" content="#2E443B">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
${siteUrl ? `<link rel="canonical" href="${esc(siteUrl)}/">` : "<!-- canonical: define seo.siteUrl en site.config.mjs -->"}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(c.nombre)}">
<meta property="og:locale" content="${esc(s.locale)}">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(s.description)}">
<meta property="og:image" content="${esc(absolute(s.ogImage))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.imagenes.esquina.alt)}">
${siteUrl ? `<meta property="og:url" content="${esc(siteUrl)}/">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.title)}">
<meta name="twitter:description" content="${esc(s.description)}">
<meta name="twitter:image" content="${esc(absolute(s.ogImage))}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
${fontLinks}
<link rel="preload" as="image" type="image/webp" imagesrcset="${heroMeta.widths.map((w) => `img/${c.imagenes.esquina.src}-${w}.webp ${w}w`).join(", ")}" imagesizes="max(100vw, 81vh)">
${FUENTES_GOOGLE ? "" : `<style id="fuentes">${fontCss}</style>\n`}<style>${pageCss}</style>
<script>${FUENTES_GOOGLE ? 'document.documentElement.classList.add("js")' : headScript}</script>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip-link" href="#main">Saltar al contenido</a>
${header}
<main id="main">
${hero}
${ubicacion}
${proyecto}
${diseno}
${apartamentos}
${ingreso}
${contacto}
</main>
${footer}
${lightbox}
<script>window.SITE=${JSON.stringify(clientConfig)};</script>
<script src="main.js" defer></script>
</body>
</html>
`;

// ---------- salida ----------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(ROOT, "public"), DIST, { recursive: true });
if (FUENTES_GOOGLE) rmSync(join(DIST, "fonts"), { recursive: true, force: true });
cpSync(join(ROOT, "src", "main.js"), join(DIST, "main.js")); // los estilos van incrustados en el HTML
writeFileSync(join(DIST, "index.html"), html);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ""}`);
if (siteUrl) {
  writeFileSync(
    join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(siteUrl)}/</loc></url></urlset>\n`
  );
}

// ---------- reporte ----------
const required = { esquina: c.imagenes.esquina, frontal: c.imagenes.frontal, plantaTipo: c.imagenes.plantaTipo, mapa: c.imagenes.mapa };
const missing = Object.values(required).filter((v) => !images[v.src]);
const optional = [c.imagenes.calle].filter((v) => !images[v.src]);
const placeholders = JSON.stringify(c).match(/\[[A-ZÁÉÍÓÚÑ_ ]+\]/g) ?? [];
console.log(`✓ ${arg("out", "dist")}/index.html generado${FUENTES_GOOGLE ? " (fuentes: Google Fonts)" : ""}`);
if (missing.length) console.log("  FALTAN imágenes:", missing.map((v) => v.src).join(", "));
if (optional.length) console.log("  Imágenes opcionales sin agregar:", optional.map((v) => v.src).join(", "));
if (placeholders.length) console.log(`  Datos pendientes (${c.mostrarPendientes ? "visibles" : "ocultos"} en la página):`, [...new Set(placeholders)].join(", "));
for (const w of warnings) console.log("  Aviso:", w);
if (!existsSync(join(DIST, "favicon.svg"))) console.log("  Aviso: falta public/favicon.svg");
