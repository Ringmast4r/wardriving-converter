"""Films one run of the converter for the README: docs/media/demo.webp, 1200 x 720, 10 pictures a second.

  py -3.13 -B capture_demo.py            run record_run.py first: this plays its recording (run.tsv)

demo.html puts on the screen every line the converter had printed after t seconds, as a terminal would. This script asks
for t = 0, 0.1, 0.2 ... to the end of the run, photographs each moment, and holds the last picture for three seconds.
So the film runs at the speed the converter ran, and shows nothing it did not print.
"""
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA, ORIGIN, quiet, serve_from

STEP, HOLD = 0.1, 3.0


def main():
    quiet()
    if not (HERE / "run.tsv").exists():
        sys.exit("run record_run.py first: this plays its recording")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 720})
        serve_from(page)
        page.goto(f"{ORIGIN}/demo.html")
        page.wait_for_function("document.body.dataset.ready === '1'")
        page.evaluate("document.fonts.ready")
        if not page.evaluate("document.fonts.check('400 15px \"DM Mono\"') && document.fonts.check('500 15px \"DM Mono\"')"):
            sys.exit("a font is missing")
        if wide := page.evaluate("tooWide()"):
            sys.exit("a line is wider than the window: " + wide)
        length = page.evaluate("window.length")
        frames, t = [], 0.0
        while t <= length + HOLD:
            page.evaluate(f"show({t:.2f})")
            frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
            t += STEP
        browser.close()
    MEDIA.mkdir(parents=True, exist_ok=True)
    file = MEDIA / "demo.webp"
    frames[0].save(file, save_all=True, append_images=frames[1:], duration=round(STEP * 1000), loop=0, quality=82, method=4)
    print(f"{file.name}: {len(frames)} pictures, {len(frames) * STEP:.0f} seconds, {file.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
