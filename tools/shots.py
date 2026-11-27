"""Regenerates the README screenshots (docs/screenshots/*.png) from the simulated test bench.

Usage:  python tools/shots.py          (needs Microsoft Edge or Google Chrome and Pillow)

It serves the project locally, opens test/test.html?demo=<scene> in a headless browser at 2x
resolution, and crops the extension panel out of each page. Nothing talks to Instagram.
"""
import functools
import http.server
import os
import socketserver
import subprocess
import sys
import tempfile
import threading

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "screenshots")
PORT = 8791
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
]
# name, scene, lang, dark, virtual-time budget (ms)
SHOTS = [
    ("list", "list", "en", False, 30000),
    ("confirm", "confirm", "en", False, 30000),
    ("running", "running", "en", False, 30000),
    ("changes", "changes", "en", False, 30000),
    ("settings", "settings", "en", False, 30000),
    ("list-dark", "list", "en", True, 30000),
    ("list-es", "list", "es", False, 30000),
    ("confirm-es", "confirm", "es", False, 30000),
]
W, H = 520, 820
SCALE = 2


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def find_browser():
    for b in BROWSERS:
        if os.path.exists(b):
            return b
    raise SystemExit("Edge or Chrome not found. Edit BROWSERS in tools/shots.py.")


def crop_panel(src, dst):
    im = Image.open(src).convert("RGBA")
    # panel: right 12px, top 12px, bottom 12px, width 460px (CSS px)
    x1 = (W - 12) * SCALE
    x0 = x1 - 460 * SCALE
    y0, y1 = 12 * SCALE, (H - 12) * SCALE
    panel = im.crop((x0, y0, x1, y1))
    mask = Image.new("L", panel.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, panel.width - 1, panel.height - 1), radius=16 * SCALE, fill=255)
    out = Image.new("RGBA", panel.size, (0, 0, 0, 0))
    out.paste(panel, (0, 0), mask)
    out.save(dst, optimize=True)
    return out.size


def panel_rendered(path):
    """True if the scene finished (magenta marker from test/demo.js) and the panel header is visible."""
    im = Image.open(path).convert("RGB")
    r, g, b = im.getpixel((2 * SCALE, 2 * SCALE))
    if not (r > 90 and b > 90 and g < 60):  # magenta, possibly dimmed by a modal overlay
        return False
    x1 = (W - 12) * SCALE
    x0 = x1 - 460 * SCALE
    box = im.crop((x0 + 20 * SCALE, 12 * SCALE + 12 * SCALE, x0 + 60 * SCALE, 12 * SCALE + 56 * SCALE))
    px = box.getdata()
    pinkish = sum(1 for r, g, b in px if r > 100 and r > g + 60 and b > 40)  # also true when a modal dims the panel
    return pinkish > 400


def main():
    os.makedirs(OUT, exist_ok=True)
    handler = functools.partial(NoCache, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    browser = find_browser()
    tmp = tempfile.mkdtemp(prefix="igc_shots_")
    only = set(sys.argv[1:])  # e.g. `python tools/shots.py list confirm`
    for name, scene, lang, dark, budget in SHOTS:
        if only and name not in only:
            continue
        raw = os.path.join(tmp, name + ".png")
        url = f"http://127.0.0.1:{PORT}/test/test.html?demo={scene}&lang={lang}&scale=0.002" + ("&theme=dark" if dark else "")
        for attempt in range(4):  # headless virtual time is occasionally flaky: retry until the scene finished
            cmd = [
                browser, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                f"--force-device-scale-factor={SCALE}", f"--window-size={W},{H}",
                f"--virtual-time-budget={budget}", f"--screenshot={raw}",
                f"--user-data-dir={os.path.join(tmp, f'profile_{name}_{attempt}')}",  # fresh profile every time: no saved state
            ]
            subprocess.run(cmd + [url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            if os.path.exists(raw) and panel_rendered(raw):
                break
            print(f"  {name}: attempt {attempt + 1} not ready, retrying")
        size = crop_panel(raw, os.path.join(OUT, name + ".png"))
        print(f"docs/screenshots/{name}.png  {size[0]}x{size[1]}")
    httpd.shutdown()


if __name__ == "__main__":
    main()
