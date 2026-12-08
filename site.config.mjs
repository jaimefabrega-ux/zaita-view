// ============================================================================
//  P.H. ZAITA VIEW · Archivo de configuración del sitio
// ----------------------------------------------------------------------------
//  Todo lo editable vive aquí: textos clave, contacto, áreas, ingreso mínimo
//  e imágenes. Después de editar, corre `npm run build` (o `node build.mjs`).
//  En Netlify/Vercel el build se ejecuta solo en cada despliegue.
//
//  Regla: no inventar datos. Lo que falte queda entre corchetes, p. ej.
//  "[INSTAGRAM]". Un dato entre corchetes NO se publica: su fila se oculta en
//  la página hasta que lo completes, y el build lo lista como pendiente.
// ============================================================================

export default {
  // Nombre del proyecto. "marca" es el wordmark del header y footer.
  // Nota: "Villa Zaita" en el resto del archivo es el sector y "Plaza Villa Zaita"
  // es la plaza: son ubicaciones, no el nombre del proyecto.
  nombre: "P.H. Zaita View",
  marca: "Zaita View",

  // true = muestra en la página los datos pendientes entre corchetes (útil para
  // revisión interna). false = los oculta hasta que estén completos.
  mostrarPendientes: false,

  // --- SEO -------------------------------------------------------------------
  seo: {
    title: "P.H. Zaita View · Apartamentos de 2 recámaras en Villa Zaita, Panamá",
    description:
      "P.H. Zaita View: apartamentos de dos recámaras en tres pisos en Villa Zaita, frente a Plaza Villa Zaita y cerca de escuela. Agenda tu visita.",
    // URL pública final del sitio (para Open Graph, canonical y sitemap). Ej.: "https://zaitaview.com"
    siteUrl: "https://jaimefabrega-ux.github.io/zaita-view",
    ogImage: "/img/og-zaita-view.jpg",
    locale: "es_PA",
  },

  // --- Contacto --------------------------------------------------------------
  contacto: {
    // WhatsApp: solo dígitos con código de país, sin "+" ni espacios. Ej.: "50760000000"
    whatsapp: "50764563325",
    // Cómo se muestra el número en pantalla. Ej.: "+507 6000-0000"
    whatsappVisible: "+507 6456-3325",
    // Usuario de Instagram sin "@". Ej.: "zaitaview"
    instagram: "[INSTAGRAM]",
    correo: "[CORREO]",
    ubicacion: "Villa Zaita, Panamá",
    // Mensajes que se abren ya escritos en WhatsApp según el botón.
    mensajeWhatsApp: "Hola, me interesa P.H. Zaita View y quisiera agendar una visita.",
    // {tipo} se reemplaza por "Tipo A" o "Tipo B".
    mensajeTipo: "Hola, me interesa el apartamento {tipo} de P.H. Zaita View y quisiera más información.",
    mensajeAsesor: "Hola, quisiera conocer las condiciones de financiamiento de P.H. Zaita View.",
  },

  // --- Hero ------------------------------------------------------------------
  hero: {
    etiqueta: "P.H.",
    titulo: "Zaita View",
    subtitulo: "Apartamentos de 2 recámaras · 3 pisos",
    // Franja inferior de la portada: nombres de lugares de `ubicacion.cercanias`
    // (se muestran con su distancia). En móvil se ven los dos primeros.
    destacados: ["Plaza Villa Zaita", "Metro Villa Zaita", "Colegio IBI Panamá", "Riba Smith Mercadito"],
  },

  // --- Ubicación -------------------------------------------------------------
  ubicacion: {
    titulo: "Cerca de lo que necesitas",
    texto: "En Villa Zaita, cerca de escuela y de la plaza.",
    destacadoValor: "8 minutos*",
    destacadoTexto: "del Corredor Norte",
    nota: "*Tiempo aproximado en auto, sujeto a ruta y tráfico.",
    pieMapa: "Ilustración de referencia del entorno. Distancias aproximadas.",
    // Lugares cercanos (del arte de ubicación). Iconos: metro, plaza, super, escuela, parque, via.
    //   mapa: posición del lugar sobre el arte, en % [horizontal, vertical].
    //   foco: centro de la vista ampliada al tocar el lugar, en % (opcional).
    // Si cambias el arte del mapa, actualiza o borra `mapa` y `foco`.
    cercanias: [
      { nombre: "Plaza Villa Zaita", distancia: "Frente al proyecto", icono: "plaza", mapa: [46.2, 60.0], foco: [44.5, 56.5] },
      { nombre: "Riba Smith Mercadito", distancia: "Aprox. 100 m", icono: "super", mapa: [46.7, 47.2], foco: [45.1, 38.2] },
      { nombre: "Colegio IBI Panamá", distancia: "Aprox. 150 m", icono: "escuela", mapa: [56.6, 28.7], foco: [62.5, 21.0] },
      { nombre: "Parque Praderas del Rocío", distancia: "Aprox. 500 m", icono: "parque", mapa: [26.4, 23.1], foco: [24.0, 14.5] },
      { nombre: "El Fuerte Villa Zaita", distancia: "Aprox. 1 km", icono: "super", mapa: [36.6, 86.2], foco: [39.9, 78.6] },
      { nombre: "Metro Villa Zaita", distancia: "Aprox. 1.2 km", icono: "metro", mapa: [11.5, 55.9], foco: [13.6, 44.8] },
      { nombre: "Rey Milla 8", distancia: "Aprox. 1.2 km", icono: "super", mapa: [78.9, 81.7], foco: [83.5, 73.0] },
      { nombre: "Corredor Norte", distancia: "Acceso por San Isidro", icono: "via", mapa: [42.3, 90.6], foco: [50.5, 89.5] },
    ],
    // Punto del proyecto sobre el arte (en %), para resaltarlo y centrar la vista ampliada.
    proyectoEnMapa: { mapa: [57.4, 64.4], foco: [60.0, 55.0] },
    // Cuando haya ubicación exacta, pega aquí la URL "src" del iframe de Google Maps
    // (Compartir → Insertar un mapa). Si tiene valor, reemplaza la imagen del mapa.
    googleMapsEmbedUrl: "",
    // Enlace "Cómo llegar" (Google Maps → Compartir → Copiar vínculo). Vacío = no se muestra.
    googleMapsUrl: "",
    calle: {
      titulo: "Tu día a día, más cerca",
      subtitulo: "Cerca de Plaza Villa Zaita y de escuela.",
      cierre: "Un nuevo hogar comienza con una nueva perspectiva.",
    },
  },

  // --- El proyecto -----------------------------------------------------------
  proyecto: {
    titulo: "Un edificio pensado para vivir con comodidad",
    texto:
      "P.H. Zaita View reúne apartamentos de dos recámaras en tres pisos, con ocho residencias por nivel distribuidas a ambos lados de un núcleo central de circulación. Una fachada contemporánea en tonos claros con acentos oscuros, balcones de vidrio y celosías de madera.",
    // Leyenda discreta sobre el render.
    leyendaRender: "Representación artística",
  },

  diseno: {
    titulo: "Arquitectura contemporánea, líneas limpias",
    texto:
      "Volúmenes blancos con paños oscuros, ventanas enmarcadas en metal y balcones con barandas de vidrio y madera que dan carácter a cada fachada.",
  },

  // Iconos disponibles: lobby, estacionamiento, mascota, seguridad.
  plantaBaja: {
    titulo: "Acceso, estacionamientos y áreas comunes",
    lista: [
      { texto: "Lobby de entrada", icono: "lobby" },
      { texto: "Estacionamientos en planta baja abierta", icono: "estacionamiento" },
      { texto: "Área pet friendly de 14.55 m²", icono: "mascota" },
      { texto: "Garita de seguridad", icono: "seguridad" },
    ],
  },

  // --- Apartamentos ----------------------------------------------------------
  // ÁREAS POR CONFIRMAR: 66.70 m² (Tipo A) y 68.20 m² (Tipo B) se midieron
  // del DWG y deben confirmarse con el cuadro de áreas del arquitecto.
  plantaTipo: {
    etiqueta: "Planta tipo",
    titulo: "Ocho apartamentos por piso",
  },
  tipos: [
    {
      id: "a",
      nombre: "Tipo A",
      resumen: "2 recámaras · 2.5 baños",
      ubicacion: "Esquina",
      porPiso: 4,
      unidades: 12,
      area: "66.70", // m² · POR CONFIRMAR con cuadro de áreas del arquitecto
      descripcionCorta: "2 recámaras · 2.5 baños · esquina",
      descripcion:
        "Residencia de esquina con sala-comedor y cocina integrados, dos recámaras y baño de visitas.",
      color: "salvia",
    },
    {
      id: "b",
      nombre: "Tipo B",
      resumen: "2 recámaras · 2 baños",
      ubicacion: "Central",
      porPiso: 4,
      unidades: 12,
      area: "68.20", // m² · POR CONFIRMAR con cuadro de áreas del arquitecto
      descripcionCorta: "2 recámaras · 2 baños · central",
      descripcion:
        "Residencia central con sala-comedor y cocina integrados y dos recámaras con baño completo cada una.",
      color: "arena",
    },
  ],

  // --- Ingreso mínimo --------------------------------------------------------
  ingresoMinimo: {
    etiqueta: "Ingreso mínimo",
    valor: "B/. 1,500.00",
    nota:
      "Consulte con su asesor inmobiliario las condiciones de los planes de financiamiento. Disponibilidad sujeta a cambio. Aplican restricciones.",
    boton: "Consultar con un asesor",
  },

  // --- Contacto (sección) ----------------------------------------------------
  contactoSeccion: {
    titulo: "Agenda tu visita",
    texto: "Escríbenos y conoce P.H. Zaita View.",
  },

  avisoLegal:
    "Las imágenes son representaciones artísticas. Áreas y disponibilidad sujetas a cambio. Aplican restricciones.",

  // --- Imágenes --------------------------------------------------------------
  // Nombre base del archivo en assets/src (sin extensión). Para cambiar una
  // imagen: reemplaza el archivo en assets/src y corre `npm run images`.
  // La captura de calle es opcional: mientras no exista, esa franja se muestra
  // solo con texto.
  imagenes: {
    esquina: { src: "render-esquina", alt: "Render de esquina de P.H. Zaita View: fachada blanca con paños oscuros, balcones de vidrio y celosías de madera" },
    frontal: { src: "render-frontal", alt: "Render de P.H. Zaita View desde la calle, con el muro perimetral, el portón de acceso y los estacionamientos en planta baja" },
    plantaTipo: { src: "planta-tipo", alt: "Plano de la planta tipo de P.H. Zaita View con ocho apartamentos: Tipo A en las esquinas resaltados en verde y Tipo B centrales resaltados en arena" },
    mapa: { src: "mapa-entorno", alt: "Vista aérea ilustrada del entorno de P.H. Zaita View en Calle Montisol, Villa Zaita, con Plaza Villa Zaita al frente, Riba Smith Mercadito, Colegio IBI Panamá, Parque Praderas del Rocío, El Fuerte Villa Zaita, Metro Villa Zaita, Rey Milla 8, la Vía Transístmica y el acceso al Corredor Norte por San Isidro" },
    calle: { src: "calle-plaza-villa-zaita", alt: "Vista de calle de Plaza Villa Zaita" },
    tipos: {
      a: {
        plano: { src: "tipo-a-plano", alt: "Plano del apartamento Tipo A: dos recámaras, dos baños y medio, sala-comedor y cocina integrados" },
        ubicacion: { src: "tipo-a-ubicacion", alt: "Ubicación del apartamento Tipo A en la esquina de la planta tipo" },
      },
      b: {
        plano: { src: "tipo-b-plano", alt: "Plano del apartamento Tipo B: dos recámaras con baño completo cada una, sala-comedor y cocina integrados" },
        ubicacion: { src: "tipo-b-ubicacion", alt: "Ubicación del apartamento Tipo B en la parte central de la planta tipo" },
      },
    },
  },
};
