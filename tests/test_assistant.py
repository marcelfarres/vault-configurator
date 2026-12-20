"""The assistant (MCP) and the page change one stack: both sides over real HTTP, against the real server.
Needs no archive; with VAULT_ARCHIVE set it also plans plates.  Run:  python -X utf8 tests/test_assistant.py"""
import http.client
import json
import os
import sys
import tempfile
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
REAL = bool(os.environ.get("VAULT_ARCHIVE"))
os.environ.setdefault("VAULT_ARCHIVE", tempfile.mkdtemp())  # before the import: server indexes the archive at import time
import assistant  # noqa: E402
import plates  # noqa: E402
import server  # noqa: E402

assistant.FILE = os.path.join(tempfile.mkdtemp(), "assistant.json")  # never the owner's own sessions
assistant.SESSIONS.clear()
TOKEN = "t" * 48
STACK = {"name": "test", "depth": 5, "layers": [], "roof": {"type": "none", "topHandle": True}, "mods": {"backbone": "none", "pegboard": "none"}}


def post(path, body, token=None, raw=False):
    c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=300)
    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream", **({"Authorization": f"Bearer {token}"} if token else {})}
    c.request("POST", path, json.dumps(body), headers)
    r = c.getresponse()
    data = r.read()
    return (r.status, data) if raw else json.loads(data)


def rpc(method, params=None, token=TOKEN):
    out = post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}, token)
    assert out["id"] == 1, out
    return out["result"]


def tool(tool_name, ok=True, **args):
    out = rpc("tools/call", {"name": tool_name, "arguments": args})
    text = out["content"][0]["text"]
    assert out["isError"] is not ok, text
    return text


def page(rev, state=None):
    return post("/api/assistant", {"token": TOKEN, "rev": rev, **({"state": state} if state else {})})


def main():
    # nobody without a paired page gets in, and a short token cannot pair
    assert post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "ping"}, "wrong", raw=True)[0] == 401
    assert post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "ping"}, raw=True)[0] == 401
    assert post("/api/assistant", {"token": "", "rev": 0, "state": {}}, raw=True)[0] == 400
    assert page(0) == {"unknown": True}
    state = {"stack": STACK, "settings": {}, "overrides": {}, "print": None}
    rev = page(0, state)["rev"]

    # the handshake of an MCP client
    init = rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "test", "version": "0"}})
    assert init["protocolVersion"] == "2025-06-18" and "get_stack" in init["instructions"]
    assert post("/mcp", {"jsonrpc": "2.0", "method": "notifications/initialized"}, TOKEN, raw=True) == (202, b"")
    tools = {t["name"]: t for t in rpc("tools/list")["tools"]}
    assert {"get_stack", "new_stack", "add_layer", "change_layer", "remove_layer", "move_layer", "set_options", "export_3mf", "mark_printed"} <= set(tools)
    assert all(t["inputSchema"]["type"] == "object" and t["description"] for t in tools.values())
    assert b"unknown method" in post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "resources/list"}, TOKEN, raw=True)[1]

    # build and change; the page gets each reason
    assert "Layer 1" not in tool("get_stack")
    tool("new_stack", layers=[{"type": "Drawers", "layout": "S", "height": 2, "facades": [[1, 1]]}, {"type": "Sustainers", "layout": "S", "height": 1}], why="a small start")
    tool("add_layer", layer={"type": "Drawers", "layout": "S", "height": 4}, position=1, why="a big drawer at the bottom")
    tool("set_options", depth=4, roof={"type": "grid", "topHandle": "tall"}, mods={"base": True}, why="roof and base")
    got = page(rev)
    st = got["state"]["stack"]
    assert got["why"] == ["a small start", "a big drawer at the bottom", "roof and base"], got["why"]
    assert [(l["type"], l["height"]) for l in st["layers"]] == [("Drawers", 4), ("Drawers", 2), ("Sustainers", 1)]
    assert st["layers"][1]["facades"] == [[1, 1]] and st["depth"] == 4 and st["roof"]["topHandle"] == "tall" and st["mods"]["base"] and st["name"] == "test"
    assert "state" not in page(got["rev"])  # nothing new
    assert "164.8 × 198.1 × 424.3 mm" in tool("get_stack"), tool("get_stack")  # 196.1 + 100.1 + sustainer 66.1 + grid roof 14.7 + base 47.3

    # the person changes a colour and a layer; the assistant sees it, and a moved layer keeps its colour
    st["layers"][2]["baseplate"] = True
    state = {**got["state"], "stack": st, "overrides": {"L2 · S 4 · 2U drawers|S4 Module 2F": {"role": "accent"}}}
    rev = page(got["rev"], state)["rev"]
    text = tool("get_stack")
    assert "The person changed since your last look" in text and "+ layer 3 (top): S sustainers 1U" in text and "baseplate" in text, text
    tool("move_layer", layer_number=2, position=1, why="small drawers lower")
    tool("remove_layer", layer_number=3, why="no lid box")
    got = page(rev)
    assert list(got["state"]["overrides"]) == ["L1 · S 4 · 2U drawers|S4 Module 2F"]
    assert [l["height"] for l in got["state"]["stack"]["layers"]] == [2, 4]

    # what cannot be built is refused with the reason, and changes nothing
    for name, args, needle in [
        ("add_layer", {"layer": {"type": "Drawers", "layout": "M", "height": 1}, "why": "x"}, "M cannot stack on a S base"),
        ("change_layer", {"layer_number": 1, "set": {"facades": [[4]]}, "why": "x"}, "facades needs 1 bay"),
        ("change_layer", {"layer_number": 9, "set": {}, "why": "x"}, "There is no layer 9"),
        ("add_layer", {"layer": {"type": "Drawers", "layout": "S", "height": 3}, "why": "x"}, "height must be one of 1, 2, 4"),
        ("set_options", {"depth": 9, "why": "x"}, "depth must be one of"),
        ("set_options", {"roof": {"type": "heavyweight"}, "why": "x"}, "only exists for L and XL"),
        ("set_options", {"colour": "red", "why": "x"}, "has no colour"),
        ("remove_layer", {"layer_number": 1}, "needs why"),
        ("print_list", {}, "Nothing is exported yet"),
        ("mark_printed", {"numbers": [1], "why": "x"}, "there is no number 1"),
        ("fly", {}, "There is no tool fly"),
    ]:
        assert needle in tool(name, ok=False, **args), (name, args)
    assert "state" not in page(got["rev"])

    # both change at once: the person's version stays and the assistant is told
    tool("set_options", name="from-assistant", why="name")
    page(got["rev"], {**got["state"], "stack": {**got["state"]["stack"], "name": "from-person"}})
    text = tool("get_stack")
    assert "your last change was not kept" in text and "from-person" in text, text

    # the checklist
    sheet = {"printed": {}, "plates": [{"file": "a.3mf", "number": n, "slot": 0, "seconds": 3600, "grams": 5, "done": False, "items": [{"part": "P", "file": "p.stl"}]} for n in (1, 2)]}
    rev = page(0, {**got["state"], "print": sheet})["rev"]
    assert "1. [ ] a.3mf plate 1" in tool("print_list")
    assert tool("mark_printed", numbers=[2], why="the person said plate 2 is done") == "1 of 2 plates are printed now."
    assert [p["done"] for p in page(rev)["state"]["print"]["plates"]] == [False, True]
    assert plates.printed_pieces(page(rev)["state"]["print"]) == {"p.stl|0": 1}

    # a restart of the server loses nothing
    tool("set_options", name="kept", why="before the restart")
    assistant.SESSIONS.clear()
    assistant.load()
    assert page(rev)["state"]["stack"]["name"] == "kept"

    # the person opens another stack: the assistant cannot change it before it has seen it
    tool("get_stack")
    page(0, {**page(rev)["state"], "id": "other", "stack": {**STACK, "name": "other"}})
    assert "another stack" in tool("add_layer", ok=False, layer={"type": "Drawers", "layout": "S", "height": 1}, why="x")
    assert "Done" in tool("add_layer", layer={"type": "Drawers", "layout": "S", "height": 1}, why="x")

    if REAL:
        text = tool("plan_plates")
        assert "pieces are on plates" in text, text
        assert "printed parts:" in tool("list_parts") and "FILE MISSING" not in tool("list_parts"), tool("list_parts")
        print(text)
    post("/api/assistant", {"token": TOKEN, "disconnect": True})
    assert post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "ping"}, TOKEN, raw=True)[0] == 401
    print("test_assistant ok")


if __name__ == "__main__":
    httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
    PORT = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    main()
