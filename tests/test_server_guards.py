"""Server guards: bad settings are refused with the field name, an export that cannot be complete
writes nothing, and another site's page can neither start work nor open a folder. Needs no archive. Run:  python -X utf8 tests/test_server_guards.py"""
import copy
import http.client
import json
import os
import sys
import tempfile
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
os.environ["VAULT_ARCHIVE"] = tempfile.mkdtemp()  # before the import: server indexes the archive at import time
import plates  # noqa: E402
import server  # noqa: E402

PRINTER = {"id": "p1", "name": "Shop printer", "bed": [220, 220], "z": 250}


def settings(**kw):
    return {"settings": kw}


def refused(body, needle):
    try:
        server.settings_of(body)
    except ValueError as err:
        assert needle in str(err), str(err)
    else:
        raise AssertionError(f"settings_of accepted {body}")


def test_settings():
    server.settings_of({})  # the defaults
    for c in plates.PRINTER_CATALOG:  # a printer as the page adds it
        server.settings_of(settings(printers=[{**c, "bed": list(c["bed"]), "id": "x", "maxH": c["z"], "enabled": True}]))
    assert server.settings_of(settings(printers=[PRINTER]))["printers"][0]["bed"] == [220, 220]
    server.settings_of(settings(printers=[{**PRINTER, "enabled": False, "bed": [0, 0]}]))  # disabled rows are ignored
    for max_h in (0, None):
        server.settings_of(settings(printers=[{**PRINTER, "maxH": max_h}]))
    for bad, needle in [
        (settings(printers=[{**PRINTER, "bed": [0, 220]}]), "Shop printer bed X"),
        (settings(printers=[{**PRINTER, "bed": [220]}]), "Shop printer"),
        (settings(printers=[{**PRINTER, "bed": ["220", 220]}]), "Shop printer"),
        (settings(printers=[{**PRINTER, "bed": [float("inf"), 220]}]), "Shop printer"),
        (settings(printers=[{**PRINTER, "z": -1}]), "Shop printer Z"),
        (settings(printers=[{**PRINTER, "z": True}]), "Shop printer Z"),
        (settings(printers=[{**PRINTER, "maxH": -5}]), "max part height"),
        (settings(printers=[{**PRINTER, "maxH": "tall"}]), "max part height"),
        (settings(spacing=-2), "Part spacing must be at least 0."),
        (settings(spacing="6"), "Part spacing needs a number."),
        (settings(edge=None), "Bed edge"),
        (settings(wallMm=0), "Shell must be above 0."),
        (settings(infill=2), "Infill must be at most 1."),
        (settings(infill=None), "Infill"),
        (settings(infill=float("inf")), "Infill"),
        (settings(density=True), "density"),
    ]:
        refused(bad, needle)


def run_export(bom, plan, test=False):
    real = server.compute_bom, plates.plan, plates.plan_tests, plates.export
    cfg = copy.deepcopy(plates.DEFAULT_SETTINGS)
    server.compute_bom = lambda body: (bom, cfg)
    plates.plan = plates.plan_tests = lambda *a: plan
    plates.export = lambda *a, **k: (_ for _ in ()).throw(AssertionError("export wrote files"))
    server.EXPORT.update({"result": None, "error": None})
    try:
        server.run_export({"stack": {"name": "guards"}, "settings": {}, "overrides": {}}, test)
    finally:
        server.compute_bom, plates.plan, plates.plan_tests, plates.export = real
    assert not server.EXPORT["result"], server.EXPORT
    return server.EXPORT["error"] or ""


def test_export_refuses_missing_files():
    bom = {"parts": [{"name": "S5 Module 2F", "qty": 2, "file": ""}, {"name": "Key Cap", "qty": 1, "file": "cap.stl"}],
           "hardware": [], "warnings": []}
    error = run_export(bom, {"plates": [], "unplaceable": []})
    assert "2 pieces have no file in the archive (first: S5 Module 2F)" in error and "Nothing was exported" in error, error


def test_export_refuses_empty_plan():
    bom = {"parts": [{"name": "Key Cap", "qty": 1, "file": "cap.stl"}], "hardware": [], "warnings": []}
    error = run_export(bom, {"plates": [], "unplaceable": [{"name": "Key Cap"}]})
    assert error == "ValueError: No plates could be planned: Key Cap does not fit an export printer. Nothing was exported.", error
    error = run_export(bom, {"plates": [], "unplaceable": []})
    assert error == "ValueError: No plates could be planned. Nothing was exported.", error
    error = run_export(bom, {"plates": []}, test=True)
    assert error.startswith("ValueError: No test plates could be planned"), error


def test_other_sites_and_paths():
    srv = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    def post(path, body, **headers):
        c = http.client.HTTPConnection(*srv.server_address)
        c.request("POST", path, json.dumps(body), {"Content-Type": "application/json", **headers})
        r = c.getresponse()
        return r.status, json.loads(r.read())
    real, opened = server.subprocess.Popen, []
    server.subprocess.Popen = lambda cmd, **k: opened.append(cmd)

    pics = ("assets/guard-test.png", "assets/help/guard-test.jpg")  # what a first start makes: renders and manual pages
    for pic in pics:
        os.makedirs(os.path.dirname(os.path.join(server.HERE, pic)), exist_ok=True)
        open(os.path.join(server.HERE, pic), "wb").close()

    def get(path, method="GET"):
        c = http.client.HTTPConnection(*srv.server_address)
        c.request(method, path)
        return c.getresponse().status
    try:
        for path in ("/", "/index.html", "/i18n.js", "/i18n/zh-CN.js", "/stack3d.js"):
            assert get(path) == 200, path
        for pic in pics:
            assert get("/" + pic) == 200, pic
        for path in ("/server.py", "/archive-path.txt", "/cache/stats.json", "/cache/assistant.json", "/output/", "/cache/", "/assets/", "/assets/help", "/assets/help/", "/assets/../server.py", "/i18n/..%2fserver.py", "/assets/%2e%2e/server.py",
                     "//server.py", "/./server.py", "/assets/..\\server.py"):
            assert get(path) == get(path, "HEAD") == 404, path  # only the page's own files
        for site in ("cross-site", "same-site"):
            assert post("/api/bom", {"stack": {}}, **{"Sec-Fetch-Site": site})[0] == 403
        assert post("/api/bom", {"stack": {}}, **{"Sec-Fetch-Site": "same-origin"})[0] == 200
        assert post("/api/bom", {"stack": {}})[0] == 200  # a script or an agent, not a browser
        for path in (tempfile.gettempdir(), server.HERE, os.path.join(server.HERE, "output", ".."), os.path.join(server.HERE, "server.py")):
            assert post("/api/open", {"path": path})[0] == 403, path
        assert not opened, opened
    finally:
        server.subprocess.Popen = real
        srv.shutdown()
        for pic in pics:
            os.remove(os.path.join(server.HERE, pic))


def test_disabled_printer():
    for fn in (lambda s: plates.plan([], s, None), lambda s: plates.plan_tests([], s, [], None)):
        try:
            fn({"printers": [{**PRINTER, "enabled": False}], "mode": "p1"})
        except ValueError as err:
            assert "not enabled" in str(err)
        else:
            raise AssertionError("a disabled printer was used")


if __name__ == "__main__":
    test_other_sites_and_paths()
    test_disabled_printer()
    test_settings()
    test_export_refuses_missing_files()
    test_export_refuses_empty_plan()
    print("test_server_guards ok")
