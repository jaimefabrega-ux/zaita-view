#!/usr/bin/env python3
"""Genera versiones WebP + JPEG optimizadas de las imágenes en assets/src.

Uso:  python3 tools/optimize_images.py
Requiere: Pillow (pip install Pillow)

Salida: public/img/<nombre>-<ancho>.webp|.jpg  y  src/images.json (manifiesto
con anchos y proporciones, que usa build.mjs para escribir width/height y srcset).
Si agregas una imagen nueva a assets/src, vuelve a correr este script.
"""
import json
import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "src"
OUT = ROOT / "public" / "img"
MANIFEST = ROOT / "src" / "images.json"

# Anchos objetivo; nunca se amplía por encima del original.
# 2400 solo aplica a originales grandes (planos) y se usa en la vista ampliada.
WIDTHS = [480, 800, 1200, 1600, 2400]
EXTS = {".jpg", ".jpeg", ".png", ".webp"}

# Calidad (WebP, JPEG) por defecto y excepciones por imagen.
QUALITY = (78, 80)
QUALITY_BY_NAME = {
    # La portada va bajo un velo verde al 70 %: admite más compresión.
    "render-esquina": (64, 70),
    # El arte del mapa tiene textos pequeños: conviene más calidad.
    "mapa-entorno": (84, 86),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*"):
        if old.suffix.lower() in {".webp", ".jpg"}:
            old.unlink()
    manifest = {}
    for path in sorted(SRC.iterdir()):
        if path.suffix.lower() not in EXTS:
            continue
        name = path.stem
        im = Image.open(path).convert("RGB")
        w, h = im.size
        q_webp, q_jpg = QUALITY_BY_NAME.get(name, QUALITY)
        widths = sorted({min(x, w) for x in WIDTHS})
        for tw in widths:
            th = round(h * tw / w)
            r = im.resize((tw, th), Image.LANCZOS) if tw != w else im
            r.save(OUT / f"{name}-{tw}.webp", "WEBP", quality=q_webp, method=6)
            r.save(OUT / f"{name}-{tw}.jpg", "JPEG", quality=q_jpg, optimize=True, progressive=True)
        manifest[name] = {"width": w, "height": h, "widths": widths}
        print(f"{name}: {w}x{h} -> {widths}")

    # Imagen Open Graph 1200x630 a partir del render de esquina.
    if "render-esquina" in manifest:
        im = Image.open(SRC / "render-esquina.jpg").convert("RGB")
        w, h = im.size
        target = 1200 / 630
        ch = round(w / target)
        top = max(0, round((h - ch) * 0.35))
        og = im.crop((0, top, w, top + ch)).resize((1200, 630), Image.LANCZOS)
        og.save(OUT / "og-zaita-view.jpg", "JPEG", quality=82, optimize=True, progressive=True)
        print("og-zaita-view.jpg: 1200x630")

    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Manifiesto: {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
