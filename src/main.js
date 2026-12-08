/* P.H. Zaita View · interacción, sin dependencias */
(function () {
  "use strict";
  var SITE = window.SITE || {};
  var d = document;
  var root = d.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  function $(sel, el) { return (el || d).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || d).querySelectorAll(sel)); }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  /* ---------- Header: fondo sólido al hacer scroll, y sección visible en el menú ----------
     La sección se calcula por geometría (la última cuyo borde superior pasó el 45 % de
     la pantalla) y no con IntersectionObserver: dentro de un iframe de otro origen
     (vistas previas, incrustaciones) el navegador ignora rootMargin y marcaría de más. */
  var header = $("[data-header]");
  var navLinks = $$("[data-nav]");
  var spied = navLinks.length ? $$("[data-spy]") : [];
  var currentId = null;
  var ticking = false;
  function syncSpy() {
    var line = (window.innerHeight || root.clientHeight) * 0.45;
    var id = ""; // en la portada no hay sección marcada
    for (var i = 0; i < spied.length; i++) {
      if (spied[i].getBoundingClientRect().top > line) break;
      id = spied[i].getAttribute("data-spy");
    }
    // Al llegar al final de la página se marca la última sección (pantallas muy altas).
    if (window.scrollY > 0 && window.scrollY + (window.innerHeight || root.clientHeight) >= root.scrollHeight - 2) {
      id = spied[spied.length - 1].getAttribute("data-spy");
    }
    if (id === currentId) return;
    currentId = id;
    navLinks.forEach(function (a) {
      if (id && a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  function onScroll() {
    ticking = false;
    header.classList.toggle("is-solid", window.scrollY > 24);
    if (spied.length) syncSpy();
  }
  function requestSync() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }
  window.addEventListener("scroll", requestSync, { passive: true });
  window.addEventListener("resize", requestSync);
  window.addEventListener("load", requestSync);
  onScroll();

  /* ---------- Menú móvil ---------- */
  var toggle = $("[data-menu-toggle]");
  var menu = $("[data-menu]");
  var menuLabel = $("[data-menu-label]");
  var desktop = window.matchMedia("(min-width: 1100px)");
  var behindMenu = $$("main, .site-footer, [data-wa-float]");
  function menuIsOpen() { return toggle.getAttribute("aria-expanded") === "true"; }
  function setMenu(open) {
    header.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    menuLabel.textContent = open ? "Cerrar menú" : "Abrir menú";
    // Mientras el menú cubre la pantalla, el resto de la página no recibe foco.
    behindMenu.forEach(function (el) { el.inert = open; });
  }
  toggle.addEventListener("click", function () { setMenu(!menuIsOpen()); });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a") && menuIsOpen()) setMenu(false);
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuIsOpen()) { setMenu(false); toggle.focus(); }
  });
  function onDesktopChange(mq) { if (mq.matches && menuIsOpen()) setMenu(false); }
  if (desktop.addEventListener) desktop.addEventListener("change", onDesktopChange);
  else if (desktop.addListener) desktop.addListener(onDesktopChange);

  /* ---------- Entrada al hacer scroll ----------
     El contenido es visible por defecto. Solo se oculta lo que el observador
     confirma que está por debajo de la pantalla, y aparece al entrar. */
  var reveals = $$(".reveal");
  if (hasIO && !reduceMotion && reveals.length) {
    var vh = function () { return window.innerHeight || root.clientHeight; };
    var showAll = function () {
      reveals.forEach(function (el) { el.classList.remove("reveal-wait"); });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (en.isIntersecting) {
          if (el.classList.contains("reveal-wait")) {
            el.classList.remove("reveal-wait");
            el.classList.add("reveal-in");
            el.addEventListener("animationend", function done(ev) {
              if (ev.target !== el) return;
              el.classList.remove("reveal-in");
              el.removeEventListener("animationend", done);
            });
          }
          io.unobserve(el);
        } else if (en.boundingClientRect.top >= vh()) {
          el.classList.add("reveal-wait");
        } else if (en.boundingClientRect.bottom <= 0) {
          io.unobserve(el); // ya quedó arriba: se deja visible
        }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
    window.addEventListener("beforeprint", showAll);
  }

  /* ---------- Botón flotante de WhatsApp ----------
     Aparece al pasar los botones de la portada y se oculta sobre el formulario. */
  var waFloat = $("[data-wa-float]");
  if (waFloat) {
    if (!hasIO) waFloat.classList.add("is-on");
    else {
      var hide = { hero: true, contacto: false };
      var syncFloat = function () { waFloat.classList.toggle("is-on", !hide.hero && !hide.contacto); };
      var watch = function (el, key, threshold) {
        if (!el) { hide[key] = false; return; }
        new IntersectionObserver(function (entries) {
          hide[key] = entries[0].isIntersecting;
          syncFloat();
        }, { threshold: threshold }).observe(el);
      };
      watch($(".hero-actions"), "hero", 0);
      watch($("#contacto"), "contacto", 0.12);
    }
  }

  /* ---------- Formulario → WhatsApp ---------- */
  var form = $("[data-wa-form]");
  if (form) {
    var errorBox = $("[data-form-error]", form);
    var okBox = $("[data-form-ok]", form);
    var okLink = $("[data-form-ok-link]", form);
    var noteBox = $("[data-form-note]", form);
    var f = form.elements;
    // Sin JavaScript el formulario usa la validación del navegador y abre WhatsApp directamente.
    form.noValidate = true;
    var setError = function (input, msg) {
      var box = d.getElementById("e-" + input.name);
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        if (box) { box.textContent = msg; box.hidden = false; }
      } else {
        input.removeAttribute("aria-invalid");
        if (box) { box.textContent = ""; box.hidden = true; }
      }
    };
    var checks = {
      nombre: function (v) { return v ? "" : "Escribe tu nombre."; },
      telefono: function (v) { return v.replace(/\D/g, "").length >= 7 ? "" : "Escribe un teléfono válido."; },
      correo: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Revisa el correo; parece incompleto."; },
    };
    // Al corregir un campo marcado, el aviso desaparece.
    ["nombre", "telefono", "correo"].forEach(function (name) {
      f[name].addEventListener("input", function () {
        if (f[name].getAttribute("aria-invalid") === "true" && !checks[name](f[name].value.trim())) setError(f[name], "");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      ["nombre", "telefono", "correo"].forEach(function (name) {
        var msg = checks[name](f[name].value.trim());
        setError(f[name], msg);
        if (msg && !firstInvalid) firstInvalid = f[name];
      });
      okBox.hidden = true;
      if (firstInvalid) {
        errorBox.textContent = "Revisa los campos marcados para poder enviar tu mensaje.";
        errorBox.hidden = false;
        firstInvalid.focus();
        return;
      }
      errorBox.hidden = true;

      var lineas = [
        SITE.mensaje || "Hola, quisiera agendar una visita.",
        "",
        "Nombre: " + f.nombre.value.trim(),
        "Teléfono: " + f.telefono.value.trim(),
      ];
      if (f.correo.value.trim()) lineas.push("Correo: " + f.correo.value.trim());
      lineas.push("Me interesa: " + f.interes.value);
      if (f.text.value.trim()) lineas.push("Mensaje: " + f.text.value.trim());

      var url = "https://wa.me/" + (SITE.whatsapp || "") + "?text=" + encodeURIComponent(lineas.join("\n"));
      // Enlace temporal: funciona también donde window.open está bloqueado.
      var link = d.createElement("a");
      link.href = url; link.target = "_blank"; link.rel = "noopener";
      d.body.appendChild(link); link.click(); link.remove();

      // No se afirma que el mensaje fue enviado: solo que WhatsApp se abrió.
      okLink.href = url;
      okBox.hidden = false;
      if (noteBox) noteBox.hidden = true;
    });
  }

  /* ---------- Mapa: resalta el lugar al pasar por la lista ---------- */
  $$("[data-place]").forEach(function (row) {
    var ring = $('.map-ring[data-ring="' + row.getAttribute("data-place") + '"]');
    if (!ring) return;
    var on = function () { ring.classList.add("is-on"); };
    var off = function () { ring.classList.remove("is-on"); };
    row.addEventListener("pointerenter", on);
    row.addEventListener("pointerleave", off);
    row.addEventListener("focus", on);
    row.addEventListener("blur", off);
  });

  /* ---------- Vista ampliada (mapa y planos) ----------
     Zoom por ancho de imagen dentro de un contenedor con scroll nativo:
     el arrastre con un dedo es el scroll del navegador. */
  var lb = $("[data-lightbox]");
  if (lb && (lb.showModal || lb.setAttribute)) {
    var stage = $("[data-lb-stage]", lb);
    var frame = $("[data-lb-frame]", lb);
    var titleEl = $("[data-lb-title]", lb);
    var btnIn = $("[data-lb-in]", lb);
    var btnOut = $("[data-lb-out]", lb);
    var btnClose = $("[data-lb-close]", lb);
    var subEl = $("[data-lb-sub]", lb);
    var bar = $("[data-lb-bar]", lb);
    var thumb = $("[data-lb-thumb]", lb);
    var st = null;          // estado de la imagen abierta
    var lastTrigger = null; // para devolver el foco al cerrar
    var lastToggle = 0;

    var measure = function () {
      var pad = stage.clientWidth >= 700 ? 28 : 0;
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var fitW = Math.max(120, Math.min(sw - pad * 2, (sh - pad * 2) * st.aspect));
      st.minW = fitW;
      st.maxW = Math.max(fitW * 2, Math.min(st.natW * 1.5, fitW * 8));
      // Imagen muy apaisada en pantalla vertical: abre a una altura legible.
      st.baseW = fitW / st.aspect < sh * 0.38 ? Math.min(st.maxW, sh * 0.72 * st.aspect) : fitW;
    };
    var syncButtons = function () {
      btnIn.setAttribute("aria-disabled", String(st.w >= st.maxW - 0.5));
      btnOut.setAttribute("aria-disabled", String(st.w <= st.minW + 0.5));
      syncBar();
    };
    // Barra fina que indica qué parte de la imagen se está viendo.
    var syncBar = function () {
      var total = stage.scrollWidth, view = stage.clientWidth;
      var scrollable = total - view > 2;
      bar.hidden = !scrollable;
      if (!scrollable) return;
      thumb.style.width = (view / total) * 100 + "%";
      thumb.style.left = (stage.scrollLeft / total) * 100 + "%";
    };
    // Cambia el ancho manteniendo fijo el punto (cx, cy) de la pantalla.
    var zoomTo = function (w, cx, cy) {
      w = clamp(w, st.minW, st.maxW);
      var r = frame.getBoundingClientRect();
      var fx = r.width ? (cx - r.left) / r.width : 0.5;
      var fy = r.height ? (cy - r.top) / r.height : 0.5;
      st.w = w;
      frame.style.width = w + "px";
      frame.style.height = w / st.aspect + "px";
      var r2 = frame.getBoundingClientRect();
      stage.scrollLeft += r2.left + fx * r2.width - cx;
      stage.scrollTop += r2.top + fy * r2.height - cy;
      syncButtons();
    };
    var center = function () {
      var r = stage.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    var zoomBy = function (factor, cx, cy) {
      var c = center();
      zoomTo(st.w * factor, cx == null ? c.x : cx, cy == null ? c.y : cy);
    };
    // Coloca la imagen a un ancho y centra el punto (fx, fy) expresado en 0..1.
    var place = function (w, fx, fy) {
      st.w = clamp(w, st.minW, st.maxW);
      frame.style.width = st.w + "px";
      frame.style.height = st.w / st.aspect + "px";
      stage.scrollLeft = frame.offsetLeft + fx * frame.offsetWidth - stage.clientWidth / 2;
      stage.scrollTop = frame.offsetTop + fy * frame.offsetHeight - stage.clientHeight / 2;
      syncButtons();
    };
    var parsePair = function (s) {
      var p = String(s || "").split(",").map(parseFloat);
      return p.length === 2 && !isNaN(p[0]) && !isNaN(p[1]) ? p : null;
    };

    var open = function (trigger) {
      var ref = trigger.getAttribute("data-zoom-ref");
      var source = ref ? $('[data-zoom-id="' + ref + '"]') : trigger.closest(".zoomable");
      if (!source) return false;
      var srcImg = $("img", source);
      var pic = $("picture", source).cloneNode(true);
      var img = $("img", pic);
      var natW = parseFloat(img.getAttribute("width")) || 1600;
      var natH = parseFloat(img.getAttribute("height")) || 900;
      // En la vista ampliada se pide siempre la versión más grande.
      $$("source", pic).forEach(function (s) { s.setAttribute("sizes", "3000px"); });
      img.setAttribute("sizes", "3000px");
      img.removeAttribute("loading");
      img.setAttribute("draggable", "false");

      var focus = parsePair(trigger.getAttribute("data-zoom-focus")) || parsePair(source.getAttribute("data-zoom-focus")) || [50, 50];
      var ring = parsePair(trigger.getAttribute("data-zoom-ring"));
      var isPlace = Boolean(ring);
      var name = isPlace ? ($(".cerca-nombre", trigger) || {}).textContent : "";
      var detail = isPlace ? ($(".cerca-dist", trigger) || {}).textContent : "";

      frame.textContent = "";
      // Mientras carga la versión grande se ve la que ya está en pantalla.
      frame.style.backgroundImage = srcImg && srcImg.currentSrc ? 'url("' + srcImg.currentSrc + '")' : "";
      frame.appendChild(pic);
      if (ring) {
        var mark = d.createElement("span");
        mark.className = "lb-ring";
        mark.style.setProperty("--x", ring[0] + "%");
        mark.style.setProperty("--y", ring[1] + "%");
        mark.setAttribute("aria-hidden", "true");
        frame.appendChild(mark);
      }
      titleEl.textContent = name || source.getAttribute("data-zoom-title") || img.alt || "";
      subEl.textContent = detail || "";
      subEl.hidden = !detail;
      st = { aspect: natW / natH, natW: parseFloat(source.getAttribute("data-zoom-w")) || natW };

      lastTrigger = trigger;
      root.classList.add("lb-open");
      if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
      measure();
      place(st.baseW, focus[0] / 100, focus[1] / 100);
      return true;
    };
    var close = function () {
      if (lb.close && lb.open) lb.close(); else { lb.removeAttribute("open"); afterClose(); }
    };
    var afterClose = function () {
      root.classList.remove("lb-open");
      frame.textContent = "";
      frame.style.backgroundImage = "";
      st = null;
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    };
    lb.addEventListener("close", afterClose);
    var barTick = false;
    stage.addEventListener("scroll", function () {
      if (barTick || !st) return;
      barTick = true;
      window.requestAnimationFrame(function () { barTick = false; if (st) syncBar(); });
    }, { passive: true });

    // Los enlaces de ampliar pasan a comportarse como botones.
    $$("[data-zoom]").forEach(function (a) {
      a.setAttribute("role", "button");
      a.removeAttribute("target");
      a.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); a.click(); }
      });
    });
    d.addEventListener("click", function (e) {
      var trigger = e.target.closest && e.target.closest("[data-zoom]");
      if (!trigger || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (open(trigger)) e.preventDefault();
    });

    btnClose.addEventListener("click", close);
    btnIn.addEventListener("click", function () { if (st) zoomBy(1.5); });
    btnOut.addEventListener("click", function () { if (st) zoomBy(1 / 1.5); });

    var toggleZoom = function (cx, cy) {
      var now = Date.now();
      if (!st || now - lastToggle < 350) return;
      lastToggle = now;
      if (st.w > st.baseW * 1.08) zoomTo(st.baseW, cx, cy);
      else zoomTo(Math.min(st.maxW, st.baseW * 2), cx, cy);
    };

    // Rueda del ratón o gesto de pellizco en trackpad
    stage.addEventListener("wheel", function (e) {
      if (!st) return;
      e.preventDefault();
      var delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomBy(Math.exp(-delta * (e.ctrlKey ? 0.012 : 0.0018)), e.clientX, e.clientY);
    }, { passive: false });
    stage.addEventListener("dblclick", function (e) { toggleZoom(e.clientX, e.clientY); });

    // Arrastre con ratón (en táctil el arrastre es el scroll nativo)
    var drag = null;
    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false, onFrame: frame.contains(e.target) };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; stage.classList.add("is-dragging"); }
      if (drag.moved) { stage.scrollLeft = drag.left - dx; stage.scrollTop = drag.top - dy; }
    });
    var endDrag = function (e) {
      if (!drag) return;
      var wasClickOutside = !drag.moved && !drag.onFrame && e.type === "pointerup";
      drag = null;
      stage.classList.remove("is-dragging");
      if (wasClickOutside) close(); // clic en el fondo, fuera de la imagen
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Táctil: pellizco con dos dedos y doble toque
    var pinch = null;
    var lastTap = null;
    var dist = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
    stage.addEventListener("touchstart", function (e) {
      if (st && e.touches.length === 2) { pinch = { d: dist(e.touches), w: st.w }; lastTap = null; }
    }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (!pinch || !st || e.touches.length !== 2) return;
      e.preventDefault();
      var t = e.touches;
      zoomTo(pinch.w * (dist(t) / pinch.d), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    }, { passive: false });
    stage.addEventListener("touchend", function (e) {
      if (pinch) { if (e.touches.length < 2) pinch = null; return; }
      if (!st || e.touches.length || e.changedTouches.length !== 1) return;
      var t = e.changedTouches[0], now = Date.now();
      if (lastTap && now - lastTap.time < 320 && Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 32) {
        e.preventDefault();
        lastTap = null;
        toggleZoom(t.clientX, t.clientY);
      } else {
        lastTap = { time: now, x: t.clientX, y: t.clientY };
      }
    }, { passive: false });
    // Safari: evita el zoom de página propio mientras se pellizca la imagen.
    ["gesturestart", "gesturechange"].forEach(function (type) {
      stage.addEventListener(type, function (e) { e.preventDefault(); }, { passive: false });
    });

    lb.addEventListener("keydown", function (e) {
      if (!st) return;
      var step = 90;
      if (e.key === "+" || e.key === "=") zoomBy(1.5);
      else if (e.key === "-" || e.key === "_") zoomBy(1 / 1.5);
      else if (e.key === "0") { var c = center(); zoomTo(st.baseW, c.x, c.y); }
      else if (e.key === "ArrowLeft") stage.scrollLeft -= step;
      else if (e.key === "ArrowRight") stage.scrollLeft += step;
      else if (e.key === "ArrowUp") stage.scrollTop -= step;
      else if (e.key === "ArrowDown") stage.scrollTop += step;
      else if (e.key === "Escape" && !lb.showModal) close();
      else return;
      if (e.key.indexOf("Arrow") === 0) e.preventDefault();
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (!st) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!st) return;
        var ratio = st.w / st.baseW;
        measure();
        var c = center();
        zoomTo(st.baseW * ratio, c.x, c.y);
      }, 120);
    });
  }
})();
