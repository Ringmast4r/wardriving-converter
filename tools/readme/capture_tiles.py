"""Makes the README's tiles and the strip at its foot: docs/media/tile-*.webp, docs/media/foot.webp.

  py -3.13 -B capture_tiles.py            run record_run.py first: the tiles show its recording (run.tsv and the files beside it)

Every tile in tiles.html is photographed at 2x on a transparent page, so the rounded corners stay rounded on GitHub's light theme.
Two tiles show text from the repository itself, which this script reads and hands to the page:
  the launcher tile   the menu of "Wardriving Converter.bat", put together from the launcher's own echo lines for the six files
                      of the made-up drive (the launcher cannot be driven by a script, so this is not a recording)
  the offline tile    every import line in universal_wardrive_converter.py
The hat at the foot is one moment of the moving picture (hero.js), drawn in software.
"""
import base64
import io
import json
import re
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA, ORIGIN, quiet, serve_from

REPO = HERE.parents[1]
FONTS = ['700 35px "Cinzel Decorative"', '400 11px "DM Mono"', '500 13px "DM Mono"']


def launcher_menu(names, folder):
    """What the launcher shows between scanning a folder and asking what to do, from its own lines."""
    bat = (REPO / "Wardriving Converter.bat").read_text(encoding="utf-8").splitlines()
    a = bat.index(":FOLDER_SCAN")
    b = next(i for i in range(a, len(bat)) if bat[i].startswith("set /p CHOICE="))
    listed = []
    for ext in re.search(r"for %%E in \(([^)]*)\)", "\n".join(bat[a:b])).group(1).split():
        listed += sorted((n for n in names if n.lower().endswith("." + ext)), key=str.lower)
    if sorted(listed) != sorted(names):
        sys.exit("the launcher would not list every file of the drive")
    out = []
    for line in bat[a:b]:
        if line.startswith("for %%E"):
            out += [f"[{i}] {n}" for i, n in enumerate(listed, 1)]
        elif line == "echo.":
            out.append("")
        elif line.startswith("echo "):
            out.append(line[5:].replace("%INPUT_PATH%", folder).replace("%COUNT%", str(len(listed))))
    out.append(re.match(r'set /p CHOICE="(.*)"', bat[b]).group(1) + "2")
    return out[next(i for i, l in enumerate(out) if l.startswith("Folder:")):]


def hat(browser, phase):
    """The hat alone at one moment, cut out and cropped to what is there."""
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.set_default_timeout(600_000)
    serve_from(page)
    page.goto(f"{ORIGIN}/hero.html?hat=1&w=2400&h=1260")
    page.wait_for_function("document.body.dataset.ready === '1' || !!document.body.dataset.error")
    if err := page.evaluate("document.body.dataset.error || ''"):
        sys.exit("the page says: " + err)
    url = page.evaluate(f"renderFrame({phase}, 'solid')")
    page.close()
    cut = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
    cut = cut.crop(cut.getchannel("A").getbbox())
    out = io.BytesIO()
    cut.save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


def main():
    if "--loud" not in sys.argv:
        quiet()
    if not (HERE / "run.tsv").exists():
        sys.exit("run record_run.py first: the tiles show its recording")
    info = json.loads((HERE / "run.json").read_text(encoding="utf-8"))
    source = (REPO / "universal_wardrive_converter.py").read_text(encoding="utf-8").splitlines()
    extra = {"launcher": launcher_menu([f["name"] for f in info["files"]], r"C:\drives\wardrives"),
             "imports": [l for l in source if re.match(r"\s*(import|from)\s", l)], "lines": len(source)}
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1240, "height": 900}, device_scale_factor=2)
        page.set_default_timeout(120_000)
        page.on("pageerror", lambda e: print("the page says:", e))
        serve_from(page)
        page.goto(f"{ORIGIN}/tiles.html")
        page.add_style_tag(content="body { background: transparent !important }")
        page.wait_for_function("document.body.dataset.loaded === '1'")
        page.evaluate("d => fill(d)", extra)
        page.evaluate("b => { document.getElementById('cut').src = b; }", hat(browser, 0.06))
        page.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth)")
        page.evaluate("document.fonts.ready")
        if not page.evaluate("fonts => fonts.every(f => document.fonts.check(f))", FONTS):
            sys.exit("a font is missing")
        if cut := page.evaluate("tooBig()"):
            sys.exit("cut off: " + "; ".join(cut))
        MEDIA.mkdir(parents=True, exist_ok=True)
        for name in page.evaluate("[...document.querySelectorAll('.tile, .foot')].map(t => t.id)"):
            png = page.locator("#" + name).screenshot(omit_background=True)
            file = MEDIA / f"{name}.webp"
            Image.open(io.BytesIO(png)).save(file, quality=84, method=6)
            print(f"{file.name}: {file.stat().st_size // 1024} KB")
        browser.close()


if __name__ == "__main__":
    main()
