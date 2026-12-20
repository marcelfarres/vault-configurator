"""Local web server for the VAULT configurator.  Run:  python server.py  (opens the browser)."""
import contextlib
import io
import json
import math
import os
import re
import struct
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
# the VAULT archive (01. DRAWERS, 02. SUSTAINERS, 03. MODIFICATIONS, the manuals): next to this folder by
# default, or wherever VAULT_ARCHIVE points (Docker mounts it at /archive)
ROOT = os.path.abspath(os.environ.get("VAULT_ARCHIVE") or os.path.dirname(HERE))
sys.path.insert(0, HERE)
# before numpy loads: our matrix products are tiny, and OpenBLAS's default pool busy-spins every core for
# no speed-up (same wall time, ~6x the CPU, all of it fan noise)
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import assets_bootstrap  # noqa: E402
import assistant  # noqa: E402
import version  # noqa: E402
import catalog  # noqa: E402
import mesh  # noqa: E402
import plates  # noqa: E402
import presets  # noqa: E402

PORT = int(os.environ.get("VAULT_PORT") or os.environ.get("PORT") or 8765)
INDEX = catalog.Index(ROOT)
BUILD = version.build_id(HERE)
SITE = catalog.load_site_data(os.path.join(HERE, "site_print_data.json"))
STATS = mesh.StatsCache(ROOT, os.path.join(HERE, "cache", "stats.json"))
BUSY = threading.Semaphore(0)  # counts running user requests; the precache thread yields while any run
LAST_USE = [0.0]  # monotonic time the last user request finished
IDLE_S = 2.0  # the warm-up resumes only after this long without user requests


def archive_rel(rel):
    """An archive path from the page, with either separator, as this OS writes it (the page names a few
    parts by fixed path; those must work on a Linux server as well as on Windows)."""
    return os.path.normpath(rel.replace("\\", "/"))


def user_begin():
    BUSY.release()


def user_end():
    LAST_USE[0] = time.monotonic()
    BUSY.acquire(blocking=False)


def busy():
    # ponytail: peeking at the counter is enough for a yield hint
    return BUSY._value > 0 or time.monotonic() - LAST_USE[0] < IDLE_S
PROGRESS = {"msg": "", "done": 0, "total": 0, "finished": False}
# printable volumes from USSA's printer-fit table, named when a part fits none of the user's printers
BIGGER = {"Bambu Lab H2S": (340, 320, 340), "Bambu Lab A2L": (330, 320, 325)}


def stats_fn(rel):
    return STATS.get(rel)


def thumb(rel):
    """Shaded thumbnail of one archive STL, rendered once and cached on disk; returns the PNG path."""
    return made_once("thumbs", rel, "png", lambda src: mesh.thumb_png(mesh.read_stl(src)))


def light_mesh(rel):
    """Small mesh of one part for the 3D stack view: counts, then vertices, then faces (little endian)."""
    def make(src):
        v, f = mesh.light(mesh.load_aligned(ROOT, rel, stats_fn(rel)))
        return struct.pack("<II", len(v), len(f)) + v.tobytes() + f.tobytes()
    return made_once("light", rel, "bin", make)


def made_once(folder, rel, ext, make):
    """A file derived from one archive STL, made on first use and kept in cache/<folder>; returns its path."""
    src = os.path.join(ROOT, rel)  # the size in the name: a part that changed with an archive update is made again
    cache = os.path.join(HERE, "cache", folder, f'{re.sub(r"[^A-Za-z0-9]+", "_", rel)}_{os.path.getsize(src)}.{ext}')
    if os.path.exists(cache):
        return cache
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    data = make(src)
    tmp = f"{cache}.{threading.get_ident()}.tmp"  # the warm-up and a page request may make the same file at once
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, cache)
    return cache


def precache():
    """Measure and picture every archive part in the background, so nothing waits on first view
    (also hydrates Google Drive). Runs at the lowest CPU priority, only while the page is idle;
    the cache folder keeps it across restarts."""
    if sys.platform.startswith("linux"):  # Linux nice is per thread: lower this one only
        try:
            os.setpriority(os.PRIO_PROCESS, threading.get_native_id(), 19)
        except OSError:
            pass
    files = [f[2] for f in INDEX.files]
    PROGRESS["total"] = len(files)
    for i, rel in enumerate(files):
        PROGRESS["done"] = i
        while busy():
            time.sleep(0.2)
        try:
            stats_fn(rel)
            thumb(rel)
        except Exception as e:  # keep going; the file is retried on demand
            print("precache skip", rel, e)
    PROGRESS["done"] = len(files)
    PROGRESS["finished"] = True


def settings_of(body):
    s = {**plates.DEFAULT_SETTINGS, **(body.get("settings") or {})}
    _validate_settings(s)
    return s


def _number(value, what):
    # JSON numbers only: float() would also accept numeric strings and booleans
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{what} needs a number.")
    return float(value)


def _positive(value, what):
    if _number(value, what) <= 0:
        raise ValueError(f"{what} must be above 0.")


def _nonnegative(value, what, maximum=None):
    number = _number(value, what)
    if number < 0:
        raise ValueError(f"{what} must be at least 0.")
    if maximum is not None and number > maximum:
        raise ValueError(f"{what} must be at most {maximum:g}.")


# the page's labels, so a message names the field the user sees (density has no field)
SETTING_LABELS = {"spacing": "Part spacing", "edge": "Bed edge", "infill": "Infill", "wallMm": "Shell", "secondsPerGram": "Seconds per gram"}


def _validate_settings(s):
    """A zero-sized bed or estimate must fail here, not as nonsense plates downstream."""
    label = lambda key: SETTING_LABELS.get(key, key)
    for p in s.get("printers") or []:
        if not p.get("enabled", True):  # the planner ignores it; a half-typed row must not block anything
            continue
        name = p.get("name") or p.get("id") or "Printer"
        bed = p.get("bed") or []
        if len(bed) != 2:
            raise ValueError(f"{name} bed needs two numbers.")
        _positive(bed[0], f"{name} bed X")
        _positive(bed[1], f"{name} bed Y")
        _positive(p.get("z"), f"{name} Z")
        if p.get("maxH"):  # empty or 0 means "use Z"
            _positive(p["maxH"], f"{name} max part height")
    for key in ("spacing", "edge"):
        if key in s:
            _nonnegative(s[key], label(key))
    if "infill" in s:  # a fraction, as the page sends it
        _nonnegative(s["infill"], label("infill"), maximum=1)
    for key in ("wallMm", "secondsPerGram", "density"):
        if key in s:
            _positive(s[key], label(key))


def biggest_printer(s):
    ps = [p for p in s["printers"] if p.get("enabled", True)]
    if s["mode"] != "both":
        ps = [p for p in ps if p["id"] == s["mode"]]
    return max(ps, key=lambda p: p["bed"][0] * p["bed"][1]) if ps else None


def estimate_from_preset(s, p):
    """Shell thickness and infill fraction of the printer's default process preset (the user can override)."""
    if not p or p.get("slicer") not in presets.SLICERS or not p.get("preset"):
        return None
    P = presets.flatten(p["preset"], presets.load_all(p["slicer"], "process"))
    if not P:
        return None
    first = lambda k, d: float(str((P.get(k) or [d])[0] if isinstance(P.get(k), list) else P.get(k, d)).rstrip("%") or d)
    walls, lw = first("wall_loops", 2), first("outer_wall_line_width", 0.42) or first("line_width", 0.42)
    density = first("sparse_infill_density", 15) / 100.0
    return {"wallMm": round(walls * lw, 2), "infill": round(density, 3), "preset": p["preset"], "printer": p["name"], "walls": int(walls), "lineWidth": lw}


def compute_bom(body):
    s = settings_of(body)
    big = biggest_printer(s)
    est = estimate_from_preset(s, big) if s.get("estimateFromPreset", True) else None
    if est:
        s["wallMm"], s["infill"] = est["wallMm"], est["infill"]
    fits_whole = (lambda rel: plates.fits(stats_fn(rel)["size"], big, float(s["edge"])) is not None) if big else (lambda rel: True)
    bom = catalog.Bom(INDEX, SITE, fits_whole).build(body["stack"])
    overrides = body.get("overrides") or {}
    kind_roles = s.get("kindRoles") or {}
    enabled = [p for p in s["printers"] if p.get("enabled", True)]
    for line in bom["parts"]:
        key = f'{line["group"]}|{line["name"]}'
        if kind_roles.get(line.get("kind")):
            line["role"] = kind_roles[line["kind"]]
        if key in overrides:
            o = overrides[key]
            if "qty" in o:
                line["qty"] = int(o["qty"])
            if "role" in o:
                line["role"] = o["role"]
        if line["file"]:
            st = stats_fn(line["file"])
            g, sec = plates.estimate(line, st, s)
            line.update({"size": st["size"], "volume_cm3": st["volume_cm3"], "tris": st["tris"], "grams": round(g, 1), "seconds": round(sec),
                         "fits": {p["id"]: plates.fits(st["size"], p, float(s["edge"])) is not None for p in enabled}})
    bom["estimate"] = est or {"wallMm": s["wallMm"], "infill": s["infill"], "preset": None}
    bom["filamentPresets"] = {p["id"]: plates.filament_presets(s, p) for p in enabled}  # what the export will use, shown as "auto"
    for l in bom["parts"]:  # say exactly why a part fits no printer: which dimension, against which limit
        if l.get("fits") and not any(l["fits"].values()):
            w, d, h = l["size"]
            why = []
            for p in enabled:
                lim = min(p["z"], p.get("maxH") or p["z"])
                if h > lim:
                    why.append(f'{p["name"]}: {h:.0f} mm tall, limit {lim:.0f} mm' + (" (no tall parts)" if lim < p["z"] else " (Z)"))
                else:
                    area = f'{p["bed"][0]}×{p["bed"][1]} mm' + (", what one nozzle reaches (the 330 mm plate is only covered by both nozzles together)" if p.get("id") == "h2c" else " bed")
                    keep = f', minus your {float(s["edge"]):g} mm edge' if float(s["edge"]) else ""
                    why.append(f'{p["name"]}: footprint {w:.1f}×{d:.1f} mm does not fit {area}{keep}, even rotated')
            bigger = [f"{n} ({x}×{y}×{z} mm)" for n, (x, y, z) in BIGGER.items() if h <= z and plates.diagonal_fit(w, d, x, y) is not None]
            bom["warnings"].append(f'{l["group"]}: {l["qty"]}× {l["name"]} ({w:.1f}×{d:.1f}×{h:.1f} mm) cannot be printed. ' + "; ".join(why) + "."
                                   + (f" It fits a {' or a '.join(bigger)}." if bigger else ""))
    return bom, s


def write_bom_md(path, stack, bom, plan_result, s):
    name_of = {p["id"]: p["name"] for p in s["printers"]}
    L = [f"# {stack.get('name') or 'VAULT stack'}", "", f"Depth {stack.get('depth')} ({156.1 + (int(stack.get('depth', 3)) - 3) * 42:.1f} mm), "
         f"{len(stack.get('layers', []))} layers.", "", "## Printed parts", "", "| Group | Part | Qty | Filament | Est. g | Est. time | Size (mm) | Note |", "|---|---|---|---|---|---|---|---|"]
    tot_g = tot_s = tot_n = 0
    for p in bom["parts"]:
        q = int(p["qty"])
        g, sec = p.get("grams", 0) * q, p.get("seconds", 0) * q
        tot_g, tot_s, tot_n = tot_g + g, tot_s + sec, tot_n + q
        size = " × ".join(f"{v:.0f}" for v in p.get("size", [])) if p.get("size") else "?"
        L.append(f"| {p['group']} | {p['name']} | {q} | {s['filaments'][s['roles'].get(p['role'], 0)]['name']} | {g:.0f} | {tot_h(sec)} | {size} | {p.get('note', '')} |")
    L += ["", f"**Total: {tot_n} pieces · ≈{tot_g:.0f} g · ≈{tot_h(tot_s)}** (sheet values where the designer supplied them, otherwise shell {s['wallMm']} mm + infill {s['infill']})", "",
          "## Hardware", "", "| Item | Qty | Where |", "|---|---|---|"]
    L += [f"| {h['item']} | {h['qty']} | {h['notes']} |" for h in bom["hardware"]]
    L += ["", "## Plates", ""]
    for pl in plan_result["plates"]:
        fil = ", ".join(s["filaments"][k]["name"] for k in pl["slots"])
        L.append(f"### {pl.get('file', '')} · plate {pl['number']}: {pl['name']} · {name_of.get(pl['printer'], pl['printer'])} · {fil} · ≈{pl['grams']:.0f} g · ≈{tot_h(pl['seconds'])}" + (" · diagonal placement" if pl.get("diagonal") else ""))
        counts = {}
        for it in pl["items"]:
            counts[it["part"]] = counts.get(it["part"], 0) + 1
        L += [f"- {n} × {k}" for k, n in counts.items()] + [""]
    if plan_result["unplaceable"]:
        L += ["## Does not fit any enabled printer", ""] + [f"- {u['name']} ({' × '.join(f'{v:.0f}' for v in u['size'])} mm)" for u in plan_result["unplaceable"]]
    if bom["warnings"]:
        L += ["", "## Warnings", ""] + [f"- {w}" for w in bom["warnings"]]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")


def tot_h(sec):
    m = round(sec / 60)
    return f"{m // 60}h {m % 60:02d}m"


EXPORT_LOCK = threading.Lock()
EXPORT = {"running": False, "percent": 0, "msg": "", "result": None, "error": None}


def run_export(body, test):
    """Background export; the UI polls /api/export_status for percent + message."""
    user_begin()
    t = time.time()
    try:
        bom, s = compute_bom(body)
        sheet, only_left = body.get("print"), bool(body.get("onlyLeft"))
        todo = plates.what_is_left(bom["parts"], sheet, s) if only_left and not test else bom["parts"]
        if only_left and not test and bom["parts"] and not any(int(line["qty"]) for line in todo):
            raise ValueError("Everything in this stack is printed already. Nothing was exported.")
        if not test:  # a main export with unfiled parts would silently write an incomplete set
            missing = plates.missing_file_lines(todo)
            if missing:
                pieces = sum(int(line["qty"]) for line in missing)
                raise ValueError(f"{pieces} pieces have no file in the archive (first: {missing[0]['name']}). "
                                 "Nothing was exported. Check that the archive folder holds the whole VAULT archive.")
        name = re.sub(r"[^A-Za-z0-9_-]+", "-", body["stack"].get("name") or "vault-stack").strip("-") or "vault-stack"
        out = os.path.join(HERE, "output", name)

        def progress(pct, msg):
            EXPORT.update({"percent": round(pct), "msg": msg})
        pr = plates.plan_tests(bom["parts"], s, body.get("kinds") or [], stats_fn) if test else plates.plan(todo, s, stats_fn)
        if not pr["plates"]:
            first = pr["unplaceable"][0]["name"] if pr.get("unplaceable") else None
            raise ValueError("No test plates could be planned for the selected part groups. Nothing was exported." if test else
                             f"No plates could be planned{': ' + first + ' does not fit an export printer' if first else ''}. Nothing was exported.")
        if test:
            files = plates.export(pr, s, out, ROOT, stats_fn, stack_name=name, suffix="_TEST", progress=progress)
            extra = []
        else:
            files = plates.export(pr, s, out, ROOT, stats_fn, stack_name=name, progress=progress)
            bom_md, stack_json = os.path.join(out, "BOM.md"), os.path.join(out, "stack.json")
            extra = [bom_md, stack_json]
            write_bom_md(bom_md, body["stack"], bom, pr, s)
            with open(stack_json, "w", encoding="utf-8") as f:
                json.dump({"stack": body["stack"], "settings": s, "overrides": body.get("overrides") or {}}, f, indent=1)
        EXPORT.update({"result": {"folder": out, "files": files, "plan": pr, "print": None if test else plates.print_sheet(sheet, pr, s, only_left, name), "seconds": round(time.time() - t, 1),
                                  "zip": name + ("_TEST" if test else "") + ".zip", "download": [f["file"] for f in files] + extra},
                       "percent": 100, "msg": "done"})
    except Exception as e:
        import traceback
        traceback.print_exc()
        EXPORT.update({"error": f"{type(e).__name__}: {e}"})
    finally:
        EXPORT["running"] = False
        user_end()


def start_export(body, test=False):
    """Starts an export in the background; one at a time, since the progress and the download are shared."""
    with EXPORT_LOCK:
        if EXPORT.get("running"):
            raise RuntimeError("an export is already running")
        EXPORT.update({"running": True, "percent": 0, "msg": "planning…", "result": None, "error": None})
    t = threading.Thread(target=run_export, args=(body, test), daemon=True)
    t.start()
    return t


def export_now(body):
    """For the assistant: export and wait."""
    start_export(body).join()
    if EXPORT["error"]:
        raise RuntimeError(EXPORT["error"])
    return EXPORT["result"]


@contextlib.contextmanager
def in_use():
    user_begin()
    try:
        yield
    finally:
        user_end()


assistant.API.update(compute_bom=compute_bom, stats_fn=stats_fn, export=export_now, use=in_use)


def spoolman(url):
    """Spools from a Spoolman server (GET /api/v1/spool), reduced to what the filament table needs."""
    if not url:
        return {"error": "no Spoolman URL"}
    try:
        with urllib.request.urlopen(url.rstrip("/") + "/api/v1/spool", timeout=6) as r:
            spools = json.loads(r.read().decode("utf-8"))
    except Exception as e:
        return {"error": f"Spoolman: {e}"}
    out = []
    for sp in spools:
        f = sp.get("filament") or {}
        out.append({"id": sp.get("id"), "name": f.get("name", ""), "vendor": (f.get("vendor") or {}).get("name", ""), "material": f.get("material", ""),
                    "color": "#" + (f.get("color_hex") or "808080")[:6], "remaining_g": round(sp.get("remaining_weight") or 0),
                    "label": f"{(f.get('vendor') or {}).get('name', '')} {f.get('name', '')} · {f.get('material', '')} · {round(sp.get('remaining_weight') or 0)} g".strip()})
    return {"spools": out}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=HERE, **k)

    def log_message(self, fmt, *args):
        if "/api/" in str(args[0] if args else ""):
            super().log_message(fmt, *args)

    def send_bytes(self, data, ctype, code=200, headers=()):
        try:
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            for h in headers:
                self.send_header(*h)
            self.end_headers()
            self.wfile.write(data)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # the page navigated away while we were computing

    def send_json(self, obj, code=200):
        self.send_bytes(json.dumps(obj).encode("utf-8"), "application/json; charset=utf-8", code)

    def can_open_folder(self):
        """Page opened on the Windows machine running the server: Explorer can show the output folder.
        Anywhere else (Docker, NAS, another PC, macOS/Linux) the export is downloaded as a zip."""
        return os.name == "nt" and self.client_address[0] in ("127.0.0.1", "::1")

    def send_thumb(self, rel):
        rel = archive_rel(rel)
        if rel.startswith("..") or not any(r == rel for _, _, r in INDEX.files):
            return self.send_json({"error": "unknown part"}, 404)
        user_begin()
        try:
            cache = thumb(rel)
        finally:
            user_end()
        with open(cache, "rb") as f:
            self.send_bytes(f.read(), "image/png", headers=[("Cache-Control", "max-age=86400")])

    def send_head(self):
        """Static files (GET and HEAD): only the page's own. The folder also holds exports, uploads and the assistant's keys."""
        rel = os.path.relpath(self.translate_path(self.path), HERE).replace(os.sep, "/")  # resolved: no way out through ".."
        if rel not in ("index.html", "i18n.js", "stack3d.js") and not re.fullmatch(r"(assets(/help)?|i18n)/[^/]+\.(png|jpg|js)", rel):
            self.send_error(404)
            return None
        return super().send_head()

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self.path = "/index.html"
            return super().do_GET()
        if self.path == "/api/meta":
            return self.send_json({"defaults": plates.DEFAULT_SETTINGS, "layouts": catalog.LAYOUTS, "allowed": catalog.ALLOWED_LAYOUTS,
                                   "patterns": catalog.PATTERNS, "width": catalog.WIDTH, "files": len(INDEX.files), "progress": PROGRESS,
                                   "roles": catalog.ROLES, "roleLabels": catalog.ROLE_LABELS, "kinds": [k for k, _ in catalog.KINDS], "materials": plates.MATERIALS, "printerCatalog": plates.PRINTER_CATALOG,
                                   "build": BUILD, "assets": assets_bootstrap.count(os.path.join(HERE, "assets")), "canOpenFolder": self.can_open_folder(),
                                   "uploadPath": presets.UPLOAD_PATH.pattern, "presetFolder": presets.PRESET_FOLDER.pattern})
        if self.path == "/api/progress":
            return self.send_json(PROGRESS)
        if self.path == "/api/presets":
            out = {}
            for k, v in presets.SLICERS.items():
                ok = os.path.isdir(v["dir"])
                out[k] = {"label": v["label"], "folder": v["folder"], "installed": ok, "native": v["native"], "presets": presets.catalog(k) if ok else [],
                          "filaments": presets.catalog(k, kind="filament") if ok else [], "machines": presets.catalog(k, kind="machine") if ok else []}
            return self.send_json(out)
        if self.path == "/api/export_status":
            return self.send_json(EXPORT)
        if self.path == "/api/download":  # the last export as one zip: 3MFs + BOM.md + stack.json
            r = EXPORT.get("result")
            if not r:
                return self.send_json({"error": "nothing exported yet"}, 404)
            buf = io.BytesIO()
            with zipfile.ZipFile(buf, "w") as z:  # stored: a 3MF is already deflated
                for p in r["download"]:
                    z.write(p, os.path.basename(p))
            return self.send_bytes(buf.getvalue(), "application/zip", headers=[("Content-Disposition", f'attachment; filename="{r["zip"]}"')])
        if self.path.startswith("/api/spoolman"):
            url = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("url", [""])[0].strip()
            return self.send_json(spoolman(url if "://" in url or not url else "http://" + url))
        if self.path.startswith("/api/find"):  # archive file for a part name (+ folder hint), for the help pictures
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            rel = next((INDEX.find(n, q.get("hint", [""])[0]) for n in q.get("name", []) if INDEX.find(n, q.get("hint", [""])[0])), None)
            return self.send_json({"file": rel})
        if self.path.startswith("/thumb/"):
            return self.send_thumb(urllib.parse.unquote(self.path[7:]))
        if self.path.startswith(("/stl/", "/light/")):  # raw archive STL for the part viewer, small mesh for the stack in 3D
            kind, name = self.path[1:].split("/", 1)
            rel = archive_rel(urllib.parse.unquote(name))
            if rel.startswith("..") or not any(r == rel for _, _, r in INDEX.files):
                return self.send_json({"error": "unknown part"}, 404)
            path = os.path.join(ROOT, rel) if kind == "stl" else light_mesh(rel)
            tag = f'"{os.path.getsize(path)}-{os.path.getmtime(path):.0f}"'  # an archive update changes parts under the same name
            same = self.headers.get("If-None-Match") == tag
            with open(path, "rb") as f:
                return self.send_bytes(b"" if same else f.read(), "model/stl" if kind == "stl" else "application/octet-stream", 304 if same else 200,
                                       headers=[("Cache-Control", "no-cache"), ("ETag", tag)])
        if self.path == "/mcp":  # no event stream: every answer comes with its POST
            return self.send_json({"error": "POST only"}, 405)
        if self.path.startswith("/api/"):
            return self.send_json({"error": "not found"}, 404)
        return super().do_GET()  # static files: /assets/*.png

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        if self.headers.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none"):  # another site's page in the same browser
            self.rfile.read(n)
            return self.send_json({"error": "requests from other sites are refused"}, 403)
        if self.path == "/mcp":  # an AI assistant; the token is the key to one page's stack
            code, answer = assistant.mcp((self.headers.get("Authorization") or "").removeprefix("Bearer ").strip(), self.rfile.read(n))
            return self.send_json(answer, code) if answer is not None else self.send_bytes(b"", "application/json", code)
        if self.path == "/api/import_pdf":  # raw PDF body from the site's "Your build" print-out
            from pypdf import PdfReader
            try:
                text = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(self.rfile.read(n))).pages)
                return self.send_json(catalog.stack_from_site_pdf(text))
            except Exception as e:
                return self.send_json({"error": f"{type(e).__name__}: {e}"}, 400)
        body = json.loads(self.rfile.read(n) or b"{}")
        if self.path == "/api/assistant":  # the page asks every 1.5 s: not "in use", or the background warm-up would never run
            try:
                return self.send_json(assistant.page(body))
            except ValueError as e:
                return self.send_json({"error": str(e)}, 400)
        user_begin()
        try:
            if self.path == "/api/bom":
                bom, s = compute_bom(body)
                return self.send_json(bom)
            if self.path == "/api/plan":
                bom, s = compute_bom(body)
                todo = plates.what_is_left(bom["parts"], body.get("print"), s) if body.get("onlyLeft") else bom["parts"]
                return self.send_json({"bom": bom, "plan": plates.plan(todo, s, stats_fn)})
            if self.path in ("/api/export", "/api/export_test"):
                start_export(body, self.path == "/api/export_test")
                return self.send_json({"started": True})
            if self.path == "/api/open":
                if not self.can_open_folder():
                    return self.send_json({"error": "only from the computer running the tool"}, 403)
                out, folder = os.path.realpath(os.path.join(HERE, "output")), os.path.realpath(body["path"])
                if not os.path.isdir(folder) or not os.path.normcase(folder + os.sep).startswith(os.path.normcase(out + os.sep)):  # a path from the page: only our own exports
                    return self.send_json({"error": "not an export folder"}, 403)
                subprocess.Popen(["explorer", folder])
                return self.send_json({"ok": True})
            if self.path == "/api/presets_upload":  # {"files": {"BambuStudio/user/…/x.json": text}} from a folder picked in the browser
                return self.send_json(presets.save_upload(body["files"]))
        except Exception as e:  # surface errors in the UI instead of a silent 500
            import traceback
            traceback.print_exc()
            return self.send_json({"error": f"{type(e).__name__}: {e}"}, 500)
        finally:
            user_end()
        return self.send_json({"error": "not found"}, 404)


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")  # Docker sets 0.0.0.0
    url = f"http://127.0.0.1:{PORT}/"
    ThreadingHTTPServer.allow_reuse_address = os.name != "nt"  # on Windows it lets a second copy share the port
    try:
        srv = ThreadingHTTPServer((host, PORT), Handler)
    except OSError:  # started twice: show the one already running instead of a traceback
        print(f"Port {PORT} is in use: the configurator is probably already running at {url}")
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        sys.exit(1)
    threading.Thread(target=lambda: assets_bootstrap.bootstrap(ROOT, os.path.join(HERE, "assets")), daemon=True).start()
    threading.Thread(target=precache, daemon=True).start()
    print(f"VAULT configurator: {url}  ({len(INDEX.files)} STL files indexed)")
    if not INDEX.files:
        print(f"No VAULT archive found at {ROOT}: set VAULT_ARCHIVE to the folder holding '01. DRAWERS'.")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    srv.serve_forever()
