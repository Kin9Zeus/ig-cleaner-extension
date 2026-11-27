"""Packages the extension into a ZIP you can share.

Usage (from the project folder):  python tools/build.py
Result: dist/ig-cleaner-v<version>.zip  (manifest.json sits at the root of the zip)

Only what the extension needs is included: manifest.json, icons/, src/, the license and the READMEs.
test/, tools/, docs/ and assets/ are left out.
"""
import json
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as f:
        manifest = json.load(f)
    version = manifest["version"]

    files = ["manifest.json", "LICENSE", "README.md", "README.es.md"]
    for folder in ("icons", "src"):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            files.append(f"{folder}/{name}")

    # everything the manifest points at must exist
    needed = set(manifest.get("icons", {}).values())
    for cs in manifest.get("content_scripts", []):
        needed.update(cs.get("js", []))
    missing = sorted(n for n in needed if not os.path.exists(os.path.join(ROOT, n)))
    if missing:
        raise SystemExit("Files referenced by the manifest are missing: " + ", ".join(missing))
    unused = sorted(n for n in files if n.startswith("src/") and n not in needed)
    if unused:
        print("Note: src/ files the manifest does not load:", ", ".join(unused))

    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    out = os.path.join(ROOT, "dist", f"ig-cleaner-v{version}.zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for name in files:
            z.write(os.path.join(ROOT, name), name)
    print(f"{out}  ({os.path.getsize(out) / 1024:.1f} KB, {len(files)} files)")


if __name__ == "__main__":
    main()
