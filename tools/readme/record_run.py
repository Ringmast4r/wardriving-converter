"""Records one real run of the converter for the README's pictures: every line it prints, with the moment it came.

  py -3.13 -B record_run.py

It writes the made-up drive (make_samples.py) into a new folder in the system's temporary folder, puts a copy of
universal_wardrive_converter.py next to it, and runs there what a person would type:

  python universal_wardrive_converter.py --folder wardrives --merge

What it keeps, all in this folder unless said otherwise:
  run.tsv                  seconds, a tab, the line. capture_demo.py plays it back; the tiles show parts of it
  run.json                 what went in and what came out: files, sizes, networks, seconds, filled cells for each column
  merged-head.csv          the first two networks of each file, as they stand in the merged CSV
  peek.json                the first network of each file, as the app wrote it
  docs/sample-run.txt      the lines alone, with the run of "Wrote ..." lines cut short

The temporary folder is deleted at the end. A run that fails is not kept.
"""
import csv
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

import make_samples

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
COMMAND = ["python", "universal_wardrive_converter.py", "--folder", "wardrives", "--merge"]


def first_network(path):
    """The lines of the first network in a file, as written."""
    if path.suffix == ".kmz":
        with zipfile.ZipFile(path) as z:
            text = z.read("doc.kml").decode("utf-8")
    else:
        text = path.read_text(encoding="iso-8859-1" if path.suffix == ".netxml" else "utf-8")
    lines = text.split("\n")
    if path.suffix == ".netxml":
        a = next(i for i, l in enumerate(lines) if "<wireless-network" in l)
        return lines[a:next(i for i, l in enumerate(lines) if "</wireless-network>" in l) + 1]
    if path.suffix in (".kml", ".kmz"):
        a = next(i for i, l in enumerate(lines) if "<Placemark>" in l)
        return lines[a:next(i for i, l in enumerate(lines) if "</Placemark>" in l) + 1]
    return lines[:4]


def main():
    work = Path(tempfile.mkdtemp(prefix="wardriving-converter-"))
    try:
        drive = work / "wardrives"
        sys.argv = [sys.argv[0], str(drive)]
        make_samples.main()
        shutil.copy(REPO / "universal_wardrive_converter.py", work)
        files = sorted(drive.iterdir(), key=lambda p: p.name.lower())
        sizes = {p.name: p.stat().st_size for p in files}
        peek = {p.name: first_network(p) for p in files}

        rows, start = [], time.perf_counter()
        run = subprocess.Popen([sys.executable] + COMMAND[1:], cwd=work, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               encoding="utf-8", env={**os.environ, "PYTHONUNBUFFERED": "1", "PYTHONIOENCODING": "utf-8"})
        for line in run.stdout:
            rows.append((time.perf_counter() - start, line.rstrip("\n")))
        if run.wait():
            sys.exit("the converter ended with status %d; nothing kept" % run.returncode)
        seconds = time.perf_counter() - start

        merged = drive / "converted" / "merged_all.csv"
        with open(merged, encoding="utf-8", newline="") as f:
            table = list(csv.reader(f))
        head, body = table[0], table[1:]
        planned = {name: count for name, count, _ in make_samples.PLAN}
        counts, at = {}, 0
        for _, line in rows:                                # the merged CSV holds the files in the order the run took them
            if "] Processing: " in line:
                name = line.split("] Processing: ", 1)[1]
                counts[name] = (at, planned[name])
                at += planned[name]
        if at != len(body):
            sys.exit(f"expected {at} networks in the merged CSV, found {len(body)}; nothing kept")
        filled = {name: {col: sum(1 for r in body[a:a + n] if r[k].strip()) for k, col in enumerate(head)} for name, (a, n) in counts.items()}

        with open(HERE / "run.tsv", "w", encoding="utf-8", newline="\n") as f:
            f.writelines(f"{t:.2f}\t{line}\n" for t, line in rows)
        with open(HERE / "merged-head.csv", "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(head)
            for name, (a, n) in counts.items():
                w.writerows(body[a:a + 2])
        (HERE / "peek.json").write_text(json.dumps(peek, indent=1), encoding="utf-8", newline="\n")
        info = {"command": " ".join(COMMAND), "python": sys.version.split()[0], "system": sys.platform, "seconds": round(seconds, 1),
                "files": [{"name": p.name, "bytes": sizes[p.name], "networks": counts[p.name][1], "filled": filled[p.name]} for p in files],
                "bytes_in": sum(sizes.values()), "networks": len(body), "columns": head, "bytes_out": merged.stat().st_size}
        (HERE / "run.json").write_text(json.dumps(info, indent=1), encoding="utf-8", newline="\n")

        short, skipped = [], 0
        for _, line in rows:                                # the text copy keeps the first three and the last "Wrote" line of each run
            if line.startswith("[*] Wrote ") and line.endswith("records..."):
                skipped += 1
                if skipped > 3:
                    last = line
                    continue
            else:
                if skipped > 3:
                    short += [f"    ... {skipped - 4} more lines like these ...", last]
                skipped = 0
            short.append(line)
        (REPO / "docs").mkdir(exist_ok=True)
        (REPO / "docs" / "sample-run.txt").write_text("> " + info["command"] + "\n" + "\n".join(short) + "\n", encoding="utf-8", newline="\n")
        print(f"recorded {len(rows)} lines, {seconds:.1f} seconds, {len(body):,} networks, "
              f"{info['bytes_in'] / 1048576:.1f} MB in, {info['bytes_out'] / 1048576:.1f} MB out")
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    main()
