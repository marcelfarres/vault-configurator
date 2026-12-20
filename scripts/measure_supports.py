"""How far do the supports reach past each part, per side? Writes support_reach.json for the packer.

Tree supports lean out of a part's outline, and the slicer does not trim them around a neighbour: parts packed
too close give "G-code conflicts detected". Each part that gets supports (catalog.py) is sliced alone with the
export's own settings, in Bambu Studio and in OrcaSlicer, and the support moves of the G-code are compared with
the part's box. The two do not build the same supports, and a small part turned by 90 degrees can get them on
its other side: the largest reach counts.
Of the modules only the shallowest and the deepest are measured: the packer takes the larger of the two for
the depths between (plates.support_reach). Name parts to measure just those.
Run again after a new archive (Windows, both slicers installed, VAULT_ARCHIVE set); it measures only new parts:
    python -X utf8 scripts/measure_supports.py <scratch folder> [part name ...]"""
import concurrent.futures as cf
import copy
import functools
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import catalog  # noqa: E402
import mesh  # noqa: E402
import plates  # noqa: E402
import presets  # noqa: E402
from tests.test_export_inside import settings_for  # noqa: E402
from tests.test_stack_parts import every_stack  # noqa: E402

EXE = {"bambu": os.environ.get("BAMBU_STUDIO", r"C:\Program Files\Bambu Studio\bambu-studio.exe"),
       "orca": os.environ.get("ORCA_SLICER", r"C:\Program Files\OrcaSlicer\orca-slicer.exe")}
ROOT = os.environ["VAULT_ARCHIVE"]
OUT = os.path.join(HERE, "support_reach.json")


def supported_parts(depth):
    """{file name: (file, supports)} of every part any stack of this depth prints with supports."""
    idx, found = catalog.Index(ROOT), {}
    idx.find = functools.lru_cache(None)(idx.find)
    for stack in every_stack(depth):
        for whole in (True, False):
            for p in catalog.Bom(idx, {}, lambda rel, ok=whole: ok).build(stack)["parts"]:
                if p["supports"] and p["file"]:
                    found[plates.reach_key(p["file"])] = (p["file"], p["supports"])
    return found


def measure(job):
    """Slice one part in the middle of the bed -> [left, right, front, back] mm of support past its box."""
    key, (rel, supports), tmp, stats, slicer, project, bed, turn = job
    d = os.path.join(tmp, re.sub(r"\W+", "_", f"{key} {slicer} {turn}"))
    os.makedirs(d)
    m = mesh.load_aligned(ROOT, rel, stats)
    w, l, _ = stats["size"]
    x, y = ((bed[0] + l) / 2, (bed[1] - w) / 2) if turn else ((bed[0] - w) / 2, (bed[1] - l) / 2)  # its corner, turned or not
    src, dst = os.path.join(d, "in.3mf"), os.path.join(d, "o.3mf")
    mesh.write_3mf(src, [{"name": key, "mesh": m, "extruder": 1, "config": dict(plates.SUPPORTS[supports]),
                          "blocker": plates.support_blocker(supports, stats["size"])}],
                   [{"name": "1", "items": [(0, x, y, turn)]}], bed, "reach", copy.deepcopy(project))
    r = subprocess.run([EXE[slicer], "--slice", "1", "--export-3mf", "o.3mf", "--outputdir", d, src], capture_output=True, timeout=900, cwd=d, creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS)
    if not os.path.exists(dst):
        return key, None, f"{slicer}: exit {r.returncode}"
    box, feature = [1e9, -1e9, 1e9, -1e9], b""
    with zipfile.ZipFile(dst) as z, z.open(next(n for n in z.namelist() if n.endswith(".gcode"))) as f:
        for line in f:
            if line.startswith(b"; FEATURE:"):
                feature = line[10:].strip()
            elif feature.startswith(b"Support") and line.startswith(b"G1 ") and b" E" in line:
                a, b = re.search(rb"X([\d.]+)", line), re.search(rb"Y([\d.]+)", line)
                if a and b:
                    a, b = float(a[1]), float(b[1])
                    box = [min(box[0], a), max(box[1], a), min(box[2], b), max(box[3], b)]
    shutil.rmtree(d)
    if turn and box[1] > 0:  # back to the part's own axes: it was turned about its corner (x, y)
        box = [x + box[2] - y, x + box[3] - y, y + x - box[1], y + x - box[0]]
    reach = [x - box[0], box[1] - x - w, y - box[2], box[3] - y - l] if box[1] > 0 else [0] * 4
    return key, [math.ceil(max(0.0, v) * 10 - .01) / 10 for v in reach], f"{slicer} {turn}°" + ("" if box[1] > 0 else ": no support")


def main():
    tmp = os.path.join(sys.argv[1], f"reach-{int(time.time())}")
    os.makedirs(tmp)
    names = sys.argv[2:]
    parts = {}
    with cf.ProcessPoolExecutor(5) as ex:
        for found in ex.map(supported_parts, (3, 4, 5, 6, 7)):
            parts.update(found)
    done = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}
    todo = names or [k for k in sorted(parts) if k not in done and not re.match(r"(S|M|L|XL)[456]", k)]
    print(f"{len(parts)} parts print with supports, {len(todo)} to measure", flush=True)
    cached = os.path.join(HERE, "cache", "stats.json")  # a copy: a running server writes the original
    if os.path.exists(cached):
        shutil.copy(cached, tmp)
    stats = mesh.StatsCache(ROOT, os.path.join(tmp, "stats.json"))
    side = 600  # a bed big enough to slice every part straight; the support settings do not depend on it
    projects = {}
    for slicer in EXE:
        s = settings_for("h2c")
        printer = next(p for p in s["printers"] if p["id"] == "h2c")
        printer.update(slicer=slicer, preset=next(r["name"] for r in presets.catalog(slicer, printer["profile"]) if r["nozzle"] == printer["nozzle"] and not r["user"] and "0.20mm Standard" in r["name"]))
        project = projects[slicer] = plates.project_for(s, printer)[0]
        project.update({"printable_area": [f"{x}x{y}" for x, y in ((0, 0), (side, 0), (side, side), (0, side))]})
        project.update({"printable_height": "400", "bed_exclude_area": [], "extruder_printable_area": [], "extruder_printable_height": []})
        project.update({"wall_loops": "1", "sparse_infill_density": "0%", "top_shell_layers": "0", "bottom_shell_layers": "0"})  # faster; the supports come out the same
        project.update({"enable_arc_fitting": "0"})  # straight moves only: an arc goes further out than its end points
    jobs = [(k, parts[k], tmp, stats.get(parts[k][0]), slicer, projects[slicer], (side, side), turn)
            for k in todo for slicer in EXE for turn in ((0,) if "Module" in k else (0, 90))]  # a body has its supports at the front either way
    fresh = {}
    failed = 0
    with cf.ThreadPoolExecutor(3) as ex:  # a module slice takes about 1 GB of memory
        for i, (key, reach, note) in enumerate(ex.map(measure, jobs), 1):
            failed = 0 if reach else failed + 1
            if reach:
                done[key] = fresh[key] = [max(v) for v in zip(reach, fresh.get(key, reach))]
            print(f"{i}/{len(jobs)} {key}: {reach} {note}", flush=True)
            if i % 10 == 0 or i == len(jobs):
                with open(OUT, "w", encoding="utf-8", newline="\n") as f:
                    f.write("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(done[k])}" for k in sorted(done)) + "\n}\n")
            if failed == 3:
                ex.shutdown(cancel_futures=True)
                raise SystemExit("3 parts in a row failed to slice")


if __name__ == "__main__":
    main()
