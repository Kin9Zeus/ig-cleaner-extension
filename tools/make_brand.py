"""Genera la identidad visual de IG Cleaner a partir del logo de Devleck (assets/devleck-logo.png).

Uso:  python tools/make_brand.py        (requiere Pillow y numpy: pip install pillow numpy)

Produce:
  icons/icon16|32|48|128.png   Icono de la extensión: baldosa oscura + flecha Devleck + insignia rosa "menos".
  src/assets.js                Imágenes incrustadas (data URI) que usa la interfaz:
                                 logo    -> logo del panel: baldosa con degradado, persona y flecha Devleck en una insignia.
                                 devleck -> marca de Devleck (baldosa oscura con la flecha) para los créditos.
Las dos piezas de marca (icono y logo del panel) son distintas a propósito.
"""
import base64
import io
import os

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "devleck-logo.png")
YELLOW = (236, 255, 12)  # amarillo de Devleck
DARK_TOP, DARK_BOT = (24, 27, 35), (11, 12, 16)
STOPS = [(0.0, (250, 126, 30)), (0.5, (214, 41, 118)), (1.0, (150, 47, 191))]


# ---------------------------------------------------------------- utilidades
def load_mark():
    im = Image.open(SRC).convert("RGBA")
    alpha = im.split()[3]
    im = im.crop(alpha.getbbox())
    solid = Image.new("RGBA", im.size, YELLOW + (255,))
    solid.putalpha(im.split()[3])  # color de marca puro, conservando el suavizado de bordes
    return solid


MARK = load_mark()


def gradient(size, stops, diagonal=True):
    n = size
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    t = (xx + yy) / (2.0 * (n - 1)) if diagonal else yy / (n - 1)
    out = np.zeros((n, n, 3), np.float32)
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        m = (t >= t0) & (t <= t1)
        k = ((t - t0) / (t1 - t0))[m][:, None]
        out[m] = np.array(c0) + (np.array(c1) - np.array(c0)) * k
    img = Image.fromarray(out.astype(np.uint8), "RGB").convert("RGBA")
    return img


def rounded_mask(size, radius):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return m


def tile(size, fill_img):
    t = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    t.paste(fill_img, (0, 0), rounded_mask(size, int(size * 0.22)))
    return t


def dark_tile(size):
    return tile(size, gradient(size, [(0.0, DARK_TOP), (1.0, DARK_BOT)], diagonal=False))


def paste_mark(canvas, cx, cy, width):
    h = round(width * MARK.height / MARK.width)
    m = MARK.resize((max(1, round(width)), max(1, h)), Image.LANCZOS)
    canvas.alpha_composite(m, (round(cx - m.width / 2), round(cy - m.height / 2)))


def circle(canvas, cx, cy, r, fill):
    d = ImageDraw.Draw(canvas)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fill)


def gradient_circle(canvas, cx, cy, r):
    size = canvas.width
    g = gradient(size, STOPS)
    m = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    canvas.paste(g, (0, 0), m)


def finish(canvas, size):
    return canvas.resize((size, size), Image.LANCZOS)


# ---------------------------------------------------------------- piezas
def make_icon(size):
    """Icono de la extensión: baldosa oscura, flecha Devleck grande y insignia rosa 'menos'."""
    k = 8 if size <= 32 else 4
    S = size * k
    c = dark_tile(S)
    small = size <= 32  # en tamaños pequeños: flecha más grande e insignia más discreta
    paste_mark(c, (0.47 if small else 0.45) * S, (0.44 if small else 0.43) * S, (0.68 if small else 0.58) * S)
    bx, by, r = 0.745 * S, 0.745 * S, (0.19 if small else 0.215) * S
    circle(c, bx, by, r * 1.2, DARK_BOT + (255,))  # corte alrededor de la insignia
    gradient_circle(c, bx, by, r)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((bx - 0.62 * r, by - 0.14 * r, bx + 0.62 * r, by + 0.14 * r), radius=0.14 * r, fill=(255, 255, 255, 255))
    return finish(c, size)


def make_panel_logo(size=128):
    """Logo dentro de la extensión: baldosa con degradado, persona blanca e insignia oscura con la flecha Devleck."""
    k = 4
    S = size * k
    c = tile(S, gradient(S, STOPS))
    white = (255, 255, 255, 255)
    # persona
    circle(c, 0.40 * S, 0.33 * S, 0.125 * S, white)
    body = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(body).ellipse((0.40 * S - 0.27 * S, 0.80 * S - 0.25 * S, 0.40 * S + 0.27 * S, 0.80 * S + 0.25 * S), fill=white)
    body = body.crop((0, 0, S, int(0.80 * S)))
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    layer.paste(body, (0, 0))
    ImageDraw.Draw(layer).rounded_rectangle((0.13 * S, 0.77 * S, 0.67 * S, 0.86 * S), radius=0.02 * S, fill=white)
    c.alpha_composite(layer)
    # insignia con la flecha de Devleck
    bx, by, r = 0.73 * S, 0.71 * S, 0.245 * S
    circle(c, bx, by, r * 1.13, white)
    circle(c, bx, by, r, DARK_BOT + (255,))
    paste_mark(c, bx, by, 1.15 * r)
    return finish(c, size)


def make_devleck_tile(size=128):
    """Marca de Devleck para los créditos."""
    k = 4
    S = size * k
    c = dark_tile(S)
    ImageDraw.Draw(c).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.22), outline=YELLOW + (70,), width=max(2, S // 64))
    paste_mark(c, 0.5 * S, 0.5 * S, 0.60 * S)
    return finish(c, size)


def data_uri(img):
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii"), len(buf.getvalue())


def main():
    out_icons = os.path.join(ROOT, "icons")
    os.makedirs(out_icons, exist_ok=True)
    for s in (16, 32, 48, 128):
        make_icon(s).save(os.path.join(out_icons, f"icon{s}.png"), optimize=True)
        print(f"icons/icon{s}.png")

    logo_uri, n1 = data_uri(make_panel_logo(128))
    dev_uri, n2 = data_uri(make_devleck_tile(128))
    js = (
        "/*\n * IG Cleaner — imágenes de marca incrustadas (generado por tools/make_brand.py; no editar a mano).\n"
        " * logo: logo del panel · devleck: marca de Devleck para los créditos.\n */\n"
        "(function () {\n  'use strict';\n  const IGC = (window.__IGC__ = window.__IGC__ || {});\n"
        "  IGC.assets = {\n"
        f"    logo: '{logo_uri}',\n"
        f"    devleck: '{dev_uri}',\n"
        "  };\n})();\n"
    )
    with open(os.path.join(ROOT, "src", "assets.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print(f"src/assets.js  (logo {n1 / 1024:.1f} KB, devleck {n2 / 1024:.1f} KB)")

    # hoja de contacto para revisar a ojo (no forma parte de la extensión)
    sheet = Image.new("RGBA", (760, 320), (255, 255, 255, 255))
    dark = Image.new("RGBA", (380, 320), (32, 33, 36, 255))
    sheet.paste(dark, (380, 0))
    x = 20
    for s in (128, 48, 32, 16):
        ic = make_icon(s)
        sheet.alpha_composite(ic, (x, 20))
        sheet.alpha_composite(ic, (x + 380, 20))
        x += s + 20
    sheet.alpha_composite(make_panel_logo(128), (20, 170))
    sheet.alpha_composite(make_panel_logo(30), (170, 170))
    sheet.alpha_composite(make_devleck_tile(128), (220, 170))
    sheet.alpha_composite(make_panel_logo(128), (400, 170))
    sheet.alpha_composite(make_devleck_tile(128), (560, 170))
    sheet.save(os.environ.get("IGC_SHEET", os.path.join(ROOT, "dist", "brand-preview.png")))


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    main()
