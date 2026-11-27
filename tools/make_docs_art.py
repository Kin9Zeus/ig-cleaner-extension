"""Builds the README artwork from the real screenshots and the brand images.

Usage:  python tools/make_docs_art.py      (needs Pillow; run tools/shots.py and tools/make_brand.py first)

Writes:
  docs/banner.svg          Header banner for the README (vector, embeds the app icon and the Devleck mark).
  docs/showcase.png        Three panels over a dark gradient (hero image).
  docs/social-preview.png  1280x640 image for GitHub's "Social preview" setting (rendered with Edge/Chrome).
"""
import base64
import io
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
SHOTS = os.path.join(DOCS, "screenshots")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

YELLOW = "#ECFF0C"


def b64png(path, size=None):
    im = Image.open(path).convert("RGBA")
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


# ------------------------------------------------------------------ showcase.png
def glow(canvas, cx, cy, r, color, alpha):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse((cx - r, cy - r, cx + r, cy + r), fill=color + (alpha,))
    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(r * 0.45)))


def with_shadow(canvas, panel, x, y, border=True):
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    alpha = panel.split()[3].point(lambda a: int(a * 0.62))
    sh.paste((0, 0, 0, 255), (x, y + 34), alpha)
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(38)))
    canvas.alpha_composite(panel, (x, y))
    if border:  # hairline so light panels do not melt into the dark background
        edge = Image.new("RGBA", panel.size, (0, 0, 0, 0))
        ImageDraw.Draw(edge).rounded_rectangle((0, 0, panel.width - 1, panel.height - 1), radius=int(panel.width * 0.035), outline=(255, 255, 255, 46), width=2)
        canvas.alpha_composite(edge, (x, y))


def build_showcase():
    W, H = 2000, 1120
    bg = Image.new("RGBA", (W, H), (11, 12, 16, 255))
    top, bot = (11, 12, 16), (22, 24, 31)
    grad = Image.new("RGBA", (1, H))
    for yy in range(H):
        t = yy / (H - 1)
        grad.putpixel((0, yy), tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    bg = grad.resize((W, H))
    glow(bg, 1500, 180, 420, (236, 255, 12), 70)
    glow(bg, 420, 980, 460, (214, 41, 118), 80)
    glow(bg, 1000, 560, 380, (150, 47, 191), 45)

    def panel(name, h):
        im = Image.open(os.path.join(SHOTS, name + ".png")).convert("RGBA")
        return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)

    left, center, right = panel("running", 900), panel("list", 1010), panel("list-dark", 900)
    with_shadow(bg, left, 150, 150)
    with_shadow(bg, right, W - 150 - right.width, 150)
    with_shadow(bg, center, (W - center.width) // 2, 55)
    out = os.path.join(DOCS, "showcase.png")
    bg.convert("RGB").save(out, optimize=True)
    print("docs/showcase.png", os.path.getsize(out) // 1024, "KB")


# ------------------------------------------------------------------ banner.svg
def build_banner():
    icon = b64png(os.path.join(ROOT, "icons", "icon128.png"), 220)
    mark = b64png(os.path.join(DOCS, "devleck-tile.png"), 64)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="400" viewBox="0 0 1280 400" role="img" aria-labelledby="t d">
  <title id="t">IG Cleaner</title>
  <desc id="d">Open-source browser extension to unfollow Instagram accounts that don't follow you back. By Devleck.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b0c10"/><stop offset="1" stop-color="#171a22"/>
    </linearGradient>
    <linearGradient id="ig" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fa7e1e"/><stop offset=".5" stop-color="#d62976"/><stop offset="1" stop-color="#962fbf"/>
    </linearGradient>
    <linearGradient id="ttl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9ecf2"/>
    </linearGradient>
    <radialGradient id="gy" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{YELLOW}" stop-opacity=".30"/><stop offset="1" stop-color="{YELLOW}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d62976" stop-opacity=".38"/><stop offset="1" stop-color="#d62976" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#ffffff" fill-opacity=".07"/></pattern>
    <clipPath id="round"><rect width="1280" height="400" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#round)">
    <rect width="1280" height="400" fill="url(#bg)"/>
    <rect width="1280" height="400" fill="url(#dots)"/>
    <circle cx="1090" cy="120" r="330" fill="url(#gy)"/>
    <circle cx="140" cy="430" r="330" fill="url(#gp)"/>
    <rect x="0" y="0" width="1280" height="5" fill="{YELLOW}"/>
  </g>

  <g font-family="'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif">
    <text x="84" y="108" font-size="15" font-weight="700" letter-spacing="4" fill="{YELLOW}">OPEN-SOURCE BROWSER EXTENSION</text>
    <text x="80" y="210" font-size="104" font-weight="800" letter-spacing="-2" fill="url(#ttl)">IG Cleaner</text>
    <text x="84" y="262" font-size="29" font-weight="500" fill="#d5d9e1">Unfollow the accounts that don't follow you back.</text>
    <text x="84" y="300" font-size="21" fill="#8f95a3">Safely. At a human pace. Only the ones you choose.</text>

    <g transform="translate(84,334)">
      <rect width="118" height="34" rx="17" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".16"/>
      <text x="59" y="22.5" font-size="14" font-weight="600" text-anchor="middle" fill="#e8ebf1">MIT license</text>
      <rect x="130" width="150" height="34" rx="17" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".16"/>
      <text x="205" y="22.5" font-size="14" font-weight="600" text-anchor="middle" fill="#e8ebf1">Edge &#183; Chrome</text>
      <rect x="292" width="136" height="34" rx="17" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".16"/>
      <text x="360" y="22.5" font-size="14" font-weight="600" text-anchor="middle" fill="#e8ebf1">Manifest V3</text>
    </g>
  </g>

  <g>
    <image x="938" y="74" width="230" height="230" xlink:href="{icon}" href="{icon}"/>
    <g transform="translate(944,336)">
      <image x="0" y="0" width="34" height="34" xlink:href="{mark}" href="{mark}"/>
      <text x="46" y="23" font-family="'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="1.5" fill="#ffffff">by <tspan fill="{YELLOW}">DEVLECK</tspan></text>
    </g>
  </g>
</svg>
"""
    out = os.path.join(DOCS, "banner.svg")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(svg)
    print("docs/banner.svg", os.path.getsize(out) // 1024, "KB")


# ------------------------------------------------------------------ social-preview.png
def build_social():
    from shots import find_browser  # reuses the browser lookup

    # right part of the showcase (center + dark panel), scaled to the card height
    sc = Image.open(os.path.join(DOCS, "showcase.png")).convert("RGB")
    sc = sc.crop((700, 0, sc.width, sc.height))
    sc = sc.resize((round(sc.width * 640 / sc.height), 640), Image.LANCZOS)
    buf = io.BytesIO()
    sc.save(buf, "PNG", optimize=True)
    show = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
    html = f"""<!doctype html><meta charset="utf-8"><style>
html,body{{margin:0;width:1280px;height:640px;overflow:hidden;background:#0b0c10;font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif}}
.bg{{position:absolute;inset:0;background:radial-gradient(520px 420px at 92% 8%,rgba(236,255,12,.22),transparent 70%),radial-gradient(560px 460px at 6% 100%,rgba(214,41,118,.32),transparent 70%),linear-gradient(135deg,#0b0c10,#171a22)}}
.top{{position:absolute;left:0;right:0;top:0;height:6px;background:{YELLOW}}}
.txt{{position:absolute;left:72px;top:140px;width:470px;color:#fff}}
.k{{font-size:15px;font-weight:700;letter-spacing:4px;color:{YELLOW}}}
h1{{margin:14px 0 8px;font-size:92px;line-height:1;font-weight:800;letter-spacing:-2px}}
p{{margin:0;font-size:27px;line-height:1.3;color:#d5d9e1;font-weight:500}}
.s{{margin-top:16px;font-size:20px;color:#8f95a3;font-weight:400}}
.by{{position:absolute;left:72px;bottom:54px;color:#fff;font-weight:700;letter-spacing:1.5px;font-size:18px}}
.by b{{color:{YELLOW}}}
.img{{position:absolute;right:0;top:0;height:640px;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 12%);mask-image:linear-gradient(to right,transparent 0,#000 12%)}}
</style><div class="bg"></div><div class="top"></div>
<img class="img" src="{show}">
<div class="txt"><div class="k">OPEN-SOURCE BROWSER EXTENSION</div><h1>IG Cleaner</h1><p>Unfollow the accounts that don't follow you back.</p><p class="s">Safely. At a human pace. Only the ones you choose.</p></div>
<div class="by">by <b>DEVLECK</b> &nbsp;·&nbsp; devleck.com</div>"""
    tmp = tempfile.mkdtemp(prefix="igc_social_")
    page = os.path.join(tmp, "social.html")
    with open(page, "w", encoding="utf-8") as f:
        f.write(html)
    out = os.path.join(DOCS, "social-preview.png")
    subprocess.run(
        [find_browser(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1280,640",
         f"--user-data-dir={os.path.join(tmp, 'p')}", f"--screenshot={out}", "file:///" + page.replace("\\", "/")],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False,
    )
    print("docs/social-preview.png", os.path.getsize(out) // 1024, "KB")


if __name__ == "__main__":
    os.makedirs(DOCS, exist_ok=True)
    # the Devleck mark tile used inside the banner comes from the generated brand assets
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import make_brand

    make_brand.make_devleck_tile(128).save(os.path.join(DOCS, "devleck-tile.png"), optimize=True)
    build_showcase()
    build_banner()
    build_social()
