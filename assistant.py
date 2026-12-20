"""MCP server: an AI assistant works on the stack open in one browser page, with the person watching.

The page pairs itself: it makes a random token, shows the command that holds it, and keeps its state here
(POST /api/assistant). The assistant sends the token with every call to /mcp (streamable HTTP, stateless:
JSON-RPC in the POST body, one JSON answer). Both sides change the same state; the page shows every change
of the assistant with its reason and an undo. The tools call the functions behind the page's own buttons."""
import copy
import difflib
import json
import os
import threading
import time

import catalog
import plates

PROTOCOLS = ("2025-06-18", "2025-03-26", "2024-11-05")
INSTRUCTIONS = """VAULT is USSA Design's printable modular storage: drawers and sustainers (boxes with a hinged lid) stacked into a tower or cart.
You work on the stack open in the person's browser page, and the person sees every change at once. The person can keep several stacks; only the open one is yours.
1. Start with get_stack. Build on what the person changed, never undo it.
2. Before you use an option you do not know, call describe_options.
3. Change with the small tools (add_layer, change_layer, move_layer, remove_layer, set_options) and say why: the person reads the reason and can undo it. new_stack replaces everything; use it only for a new design.
4. Check the answer of every change: it lists the warnings, for example a part that fits no printer.
5. Layers count from the bottom: layer 1 is the base and sets the width family of the stack.
6. Printing: plan_plates shows the plates, export_3mf writes the files, mark_printed keeps the person's checklist.
Sizes are in mm. 1U is 52 mm high."""

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache", "assistant.json")
KEEP = 20  # pages; the ones not seen for the longest time go first
SESSIONS = {}  # token -> {"rev", "state", "by", "log": [[rev, why]], "told": rev the assistant saw, "text": the digest it saw, "page": last contact}
LOCK = threading.RLock()  # ponytail: one lock for all pages; one per token if many people share a server
API = {}  # filled by server.py: compute_bom, stats_fn, export(body) -> result, use() context manager


class ToolError(Exception):
    """Text for the assistant: what was wrong and what to do instead."""


def load():
    try:
        with open(FILE, encoding="utf-8") as f:
            SESSIONS.update(json.load(f))
    except (OSError, ValueError):
        pass  # none yet, or cut off by a crash: the page sends its state again


def store():
    """Kept on disk, so a restart of the server loses no change the page has not fetched yet."""
    for token in sorted(SESSIONS, key=lambda t: -SESSIONS[t]["page"])[KEEP:]:
        del SESSIONS[token]
    os.makedirs(os.path.dirname(FILE), exist_ok=True)
    with open(FILE + ".tmp", "w", encoding="utf-8") as f:
        json.dump(SESSIONS, f)
    os.replace(FILE + ".tmp", FILE)


def changed_by_assistant(s, why):
    s.update(rev=s["rev"] + 1, by="assistant")
    s["log"] = s["log"][-20:] + [[s["rev"], str(why)[:300]]]
    store()


# ---------------------------------------------------------------- the page's side
def page(body):
    """The page sends its state when the person changed it, else only its revision. It gets a newer state of the
    assistant back. If both changed it at once, the person's version stays and the assistant is told."""
    token, state = str(body.get("token") or ""), body.get("state")
    if len(token) < 24:
        raise ValueError("no pairing token")
    with LOCK:
        if body.get("disconnect"):
            SESSIONS.pop(token, None)
            store()
            return {"rev": 0}
        s = SESSIONS.get(token)
        if state is not None:
            if s is None:
                s = SESSIONS[token] = {"rev": 0, "told": 0, "text": "", "lost": False, "log": [], "page": 0}
            s["lost"] = s.get("by") == "assistant" and body.get("rev") != s["rev"]
            s.update(rev=s["rev"] + 1, state=state, by="page", page=time.time())
            store()
        elif s is None:
            return {"unknown": True}  # the server restarted: the page sends its state again
        s["page"] = time.time()
        out = {"rev": s["rev"], "used": s["told"] > 0}
        if body.get("rev") != s["rev"] and state is None:
            out.update(state=s["state"], why=[w for r, w in s["log"] if r > (body.get("rev") or 0)])
        return out


# ---------------------------------------------------------------- what the assistant reads
def layer_line(i, n, l):
    what = [f"{l['layout']} {l['type'].lower()} {l['height']}U"]
    if l["type"] == "Drawers":
        what.append("facades " + " | ".join("+".join(map(str, f)) for f in l["facades"]))
        what += [f"interior {l.get('interior', 'none')}", f"lock {l.get('key', 'key')}"]
        what += [w for k, w in (("labels", "labels"), ("rails", "geared rails"), ("manualSupports", "support braces")) if l.get(k)]
    else:
        what += [f"interior {l.get('variant', 'Flat').lower()}"] if l["layout"] in ("L", "XL") else ["dividers"] if l.get("dividers") else []
        what += ["baseplate"] if l.get("baseplate") else []
    return f"layer {i + 1}{' (base)' if i == 0 else ' (top)' if i == n - 1 else ''}: " + ", ".join(what)


def stack_lines(st):
    layers, roof, mods = st.get("layers") or [], st.get("roof") or {}, st.get("mods") or {}
    top = {False: "", "tall": " with the taller handle"}.get(roof.get("topHandle", True), " with top handle") if roof.get("type") == "grid" else ""
    on = [k if v is True else f"{k} {v}" for k, v in mods.items() if v and v != "none"]
    # as the size line under the page's drawing
    height = sum(66.1 if l["type"] == "Sustainers" and l["height"] == 1 else {1: 52.1, 2: 100.1, 4: 196.1}[l["height"]] for l in layers)
    height += {"grid": 14.7, "table": 14.8, "bowl": 21.8, "undertable": 21.4, "heavyweight": 88.3}.get(roof.get("type"), 0) + ((47.3 + (60 if mods.get("feet") else 0)) if mods.get("base") else 0)
    size = f"{catalog.WIDTH[catalog.LAYOUT_FAMILY[layers[0]['layout']]]:.1f} × {156.1 + (int(st.get('depth') or 3) - 3) * 42:.1f} × {height:.1f} mm (W × D × H, without wheels and handles)" if layers else "no layers yet"
    return ([f"stack \"{st.get('name') or 'unnamed'}\" · depth {st.get('depth')} · {size}", f"roof: {roof.get('type', 'none')}{top}"]
            + [layer_line(i, len(layers), l) for i, l in reversed(list(enumerate(layers)))] + ["modifications: " + (", ".join(on) or "none")])


def body_of(state):
    return {"stack": state["stack"], "settings": state.get("settings") or {}, "overrides": state.get("overrides") or {}, "print": state.get("print")}


def digest(s, first=""):
    state = s["state"]
    lines = stack_lines(state["stack"])
    out = [first] if first else []
    if s["lost"]:
        out.append("The person changed the stack at the same moment, so your last change was not kept.")
        s["lost"] = False
    if s["text"] and s["by"] == "page" and s["told"] != s["rev"]:
        diff = [d for d in difflib.ndiff(s["text"].splitlines(), lines) if d[:2] in ("- ", "+ ")]
        out.append("The person changed since your last look:\n" + "\n".join("  " + d for d in diff) if diff else "The person changed settings or colours since your last look.")
    if time.time() - s["page"] > 90:
        out.append("The page is closed now; the person sees the changes when it opens again.")
    out += lines
    if state["stack"].get("layers"):
        with API["use"]():
            bom, cfg = API["compute_bom"](body_of(state))
        n = sum(int(p["qty"]) for p in bom["parts"])
        g, sec = (sum((p.get(k) or 0) * int(p["qty"]) for p in bom["parts"]) for k in ("grams", "seconds"))
        out.append("printers: " + (", ".join(f"{p['name']} ({p['bed'][0]}×{p['bed'][1]}×{p['z']} mm)" for p in cfg["printers"] if p.get("enabled", True)) or "none enabled"))
        out.append(f"result: {n} printed pieces · ≈{g / 1000:.1f} kg · ≈{sec / 3600:.0f} h of printing" + progress(state))
        out += ["warnings:", *("  " + w for w in bom["warnings"])] if bom["warnings"] else ["no warnings"]
    s["told"], s["text"], s["open"] = s["rev"], "\n".join(lines), state.get("id")
    return "\n".join(out)


def progress(state):
    pr = state.get("print") or {}
    pls = pr.get("plates") or []
    return f" · {sum(bool(p.get('done')) for p in pls)} of {len(pls)} exported plates printed" if pls else ""


# ---------------------------------------------------------------- tools
TOOLS = []
LAYER = {"type": "object", "additionalProperties": False, "properties": {
    "type": {"type": "string", "enum": ["Drawers", "Sustainers"]},
    "layout": {"type": "string", "enum": list(catalog.LAYOUTS), "description": "Width. S 165, M 254, L 330, XL 419 mm. SS = two S bays on an L stack, SM = S and M bays on an XL stack."},
    "height": {"type": "integer", "enum": [1, 2, 4], "description": "Units. XL-width layers (XL, SM) only exist in 1."},
    "facades": {"type": "array", "items": {"type": "array", "items": {"type": "integer"}}, "description": "Drawers only: per bay, the drawer heights from top to bottom; they add up to the layer height. [[1, 1]] = two 1U drawers in a 2U layer. Default: one drawer per bay."},
    "interior": {"type": "string", "enum": ["none", "baseplate", "baseplate1h", "baseplate2h", "grid"]},
    "gridW": {"type": "integer", "minimum": 0}, "gridD": {"type": "integer", "minimum": 0}, "gridHeight": {"type": "string", "enum": ["20"]},
    "key": {"type": "string", "enum": ["key", "hidden", "none"]}, "labels": {"type": "boolean"}, "rails": {"type": "boolean"}, "manualSupports": {"type": "boolean"},
    "variant": {"type": "string", "enum": ["Flat", "Dividers", "Sealed"], "description": "L and XL sustainers"},
    "dividers": {"type": "boolean", "description": "S and M sustainers"}, "divW": {"type": "integer", "minimum": 0}, "divD": {"type": "integer", "minimum": 0},
    "baseplate": {"type": "boolean", "description": "Sustainers: Gridfinity baseplate"}}}
OPTIONS = {
    "name": {"type": "string"}, "depth": {"type": "integer", "enum": [3, 4, 5, 6, 7], "description": "Grid units for every layer: 3 = 156 mm ... 7 = 324 mm"},
    "roof": {"type": "object", "additionalProperties": False, "properties": {"type": {"type": "string", "enum": list(catalog.ROOFS)}, "topHandle": {"enum": [True, False, "tall"]}}},
    "mods": {"type": "object", "additionalProperties": False, "properties": {k: {"type": "boolean"} if v is bool else {"type": "string", "enum": list(v)} for k, v in catalog.MODS.items()}}}
WHY = {"type": "string", "description": "One short sentence for the person: what you changed and why."}


def tool(description, required=(), **properties):
    def add(fn):
        TOOLS.append({"name": fn.__name__, "description": description, "fn": fn,
                      "inputSchema": {"type": "object", "properties": properties, "required": list(required), "additionalProperties": False}})
        return fn
    return add


def change(s, why, edit):
    """One change of the stack: checked as a whole, kept as one undo step of the page."""
    stack = copy.deepcopy(s["state"]["stack"])
    overrides = edit(stack) or (lambda n: n)
    try:
        stack = catalog.check_stack(stack)
    except ValueError as e:
        raise ToolError(f"{e} Nothing was changed.")
    old = s["state"].get("overrides") or {}
    s["state"] = {**s["state"], "stack": stack, "overrides": catalog.move_overrides(old, overrides)}
    changed_by_assistant(s, why)
    return digest(s, "Done. The person sees it in the page.")


def at(stack, n):
    if not 1 <= n <= len(stack["layers"]):
        raise ToolError(f"There is no layer {n}: the stack has {len(stack['layers'])} layers, counted from the bottom.")
    return n - 1


@tool("Read the stack in the person's page: layers, roof, modifications, printers, totals, warnings, and what the person changed since your last call. Call this first.")
def get_stack(s):
    return digest(s)


@tool("What every option means, which widths stack on which base, and which drawer splits exist.")
def describe_options(s):
    return "\n".join([
        "Widths (mm): " + ", ".join(f"{k} {v:g}" for k, v in catalog.WIDTH.items()) + ". Heights: a layer adds 52.1 (1U), 100.1 (2U) or 196.1 (4U), a 1U sustainer 66.1; there is no 3U.",
        "Layer 1 sets the family. On top of it: " + "; ".join(f"{b}: {', '.join(v)}" for b, v in catalog.ALLOWED_LAYOUTS.items()) + ".",
        "Drawer splits per bay (top to bottom): " + "; ".join(f"{h}U: {', '.join('+'.join(map(str, p)) for p in ps)}" for h, ps in catalog.PATTERNS.items()) + ".",
        "Interior: baseplate = Gridfinity grid (1h/2h with lifting handles, S and M only), grid = movable divider walls (gridW across, gridD deep).",
        "Lock: key = knob, hidden = flush with the front, none. Geared rails are added by themselves when a bay holds more than one drawer.",
        "Sustainers on L/XL: variant Flat, Dividers (divW, divD) or Sealed. On S/M: dividers true with divW.",
        "Roofs: grid (Gridfinity, optional carry handle), table, bowl, undertable (hangs under a table), heavyweight (L and XL only).",
        "Modifications: base (needed for wheels and casters), wheels with feet, or casters; backbone wide or universal (needed for pullout, stationary, connectors); pegboard ussa or ikea; wallmount.",
        "Designer's advice for a cart: a 2U module right above the base and one right below the roof.",
        "Depth 6 and 7 use split parts when the printer is too small for the one-piece file."])


@tool("Replace the whole stack by a new design. The person can undo it. Layers are listed from the bottom up.", ("layers", "why"),
      layers={"type": "array", "items": {**LAYER, "required": ["type", "layout", "height"]}, "minItems": 1}, why=WHY, **OPTIONS)
def new_stack(s, layers, why, **options):
    def edit(st):
        st.update({"layers": layers, "roof": {"type": "none"}, "mods": {}, **options})
        return lambda n: None
    return change(s, why, edit)


@tool("Add a layer. position counts from the bottom (1 = new base); without it the layer goes on top, under the roof.", ("layer", "why"),
      layer={**LAYER, "required": ["type", "layout", "height"]}, position={"type": "integer", "minimum": 1}, why=WHY)
def add_layer(s, layer, why, position=None):
    def edit(st):
        i = len(st["layers"]) if position is None else min(position - 1, len(st["layers"]))
        st["layers"].insert(i, layer)
        return lambda n: n + (n >= i)
    return change(s, why, edit)


@tool("Change some options of one layer; what you leave out stays.", ("layer_number", "set", "why"), layer_number={"type": "integer", "minimum": 1}, set=LAYER, why=WHY)
def change_layer(s, layer_number, set, why):
    def edit(st):
        i = at(st, layer_number)
        layer = {**st["layers"][i], **set}
        if "facades" not in set and ({"height", "layout", "type"} & set.keys()):
            layer.pop("facades", None)  # the old split does not fit the new size: back to one drawer per bay
        st["layers"][i] = layer
    return change(s, why, edit)


@tool("Remove one layer.", ("layer_number", "why"), layer_number={"type": "integer", "minimum": 1}, why=WHY)
def remove_layer(s, layer_number, why):
    def edit(st):
        i = at(st, layer_number)
        del st["layers"][i]
        return lambda n: None if n == i else n - (n > i)
    return change(s, why, edit)


@tool("Move one layer to another position, counted from the bottom.", ("layer_number", "position", "why"),
      layer_number={"type": "integer", "minimum": 1}, position={"type": "integer", "minimum": 1}, why=WHY)
def move_layer(s, layer_number, position, why):
    def edit(st):
        i, j = at(st, layer_number), at(st, position)
        order = list(range(len(st["layers"])))
        order.insert(j, order.pop(i))
        st["layers"] = [st["layers"][k] for k in order]
        return order.index
    return change(s, why, edit)


@tool("Set the name, the depth, the roof or modifications; what you leave out stays.", ("why",), why=WHY, **OPTIONS)
def set_options(s, why, **options):
    def edit(st):
        for k, v in options.items():
            st[k] = {**(st.get(k) or {}), **v} if isinstance(v, dict) else v
    return change(s, why, edit)


@tool("The printed parts with quantity, size and weight, and the hardware to buy.")
def list_parts(s):
    with API["use"]():
        bom, _ = API["compute_bom"](body_of(s["state"]))
    by = {}
    for p in bom["parts"]:
        e = by.setdefault((p["name"], p["file"]), {**p, "qty": 0})
        e["qty"] += int(p["qty"])
    return "\n".join(["printed parts:", *(f"  {p['qty']}× {p['name']}" + (f" · {'×'.join(f'{v:.0f}' for v in p['size'])} mm · {p['grams']:.0f} g each" if p.get("size") else " · FILE MISSING") for p in by.values()),
                      "hardware to buy:", *(f"  {h['qty']}× {h['item']} ({h['notes']})" for h in bom["hardware"])] + (["warnings:", *("  " + w for w in bom["warnings"])] if bom["warnings"] else []))


@tool("Pack the parts on print plates without writing files: plates per printer, time, and parts that fit no printer.")
def plan_plates(s):
    with API["use"]():
        bom, cfg = API["compute_bom"](body_of(s["state"]))
        pr = plates.plan(bom["parts"], cfg, API["stats_fn"])
    names, out = {p["id"]: p["name"] for p in cfg["printers"]}, []
    for pid in load_order(pr["plates"]):
        mine = [p for p in pr["plates"] if p["printer"] == pid]
        out.append(f"{names.get(pid, pid)}: {len(mine)} plates in {max(p['part'] for p in mine)} file(s) · ≈{sum(p['seconds'] for p in mine) / 3600:.0f} h · ≈{sum(p['grams'] for p in mine) / 1000:.1f} kg")
    out.append(f"{pr['placed']} of {pr['pieces']} pieces are on plates")
    return "\n".join(out + [f"does not fit: {u.get('qty', 1)}× {u['name']} ({' × '.join(f'{v:.0f}' for v in u['size'])} mm)" for u in pr["unplaceable"]])


def load_order(pls):
    return list(dict.fromkeys(p["printer"] for p in pls))


@tool("Write the 3MF files for the slicer. It can take some minutes. The page's Print tab then shows the plates as a checklist.",
      only_left={"type": "boolean", "description": "Leave out what the checklist says is printed. Default true."})
def export_3mf(s, only_left=True):
    LOCK.release()  # minutes of work: the page must stay usable
    try:
        result = API["export"]({**body_of(s["state"]), "onlyLeft": only_left})
    except (ValueError, RuntimeError) as e:
        raise ToolError(str(e))
    finally:
        LOCK.acquire()
    s["state"] = {**s["state"], "print": result["print"]}
    changed_by_assistant(s, "Exported the 3MF files; the Print tab has the checklist.")
    s["told"] = s["rev"]
    return "\n".join([f"{f['file'].replace(chr(92), '/').split('/')[-1]}: {f['plates']} plates, {f['items']} pieces" + (f" · warning: {f['warning']}" if f["warning"] else "") for f in result["files"]]
                     + ["The person downloads them with the download link in the page (tab Plates & export), or finds them in the tool's output folder."])


@tool("The print checklist of the last export: every plate with its file, number, filament, time and whether it is printed.")
def print_list(s):
    pls = (s["state"].get("print") or {}).get("plates") or []
    if not pls:
        raise ToolError("Nothing is exported yet. Call export_3mf, or ask the person to export.")
    fil = ((s["state"].get("settings") or {}).get("filaments") or [])
    return "\n".join(f"{i + 1}. [{'x' if p.get('done') else ' '}] {p['file']} plate {p['number']} · {fil[p['slot']]['name'] if p['slot'] < len(fil) else 'slot ' + str(p['slot'] + 1)} · ≈{p['seconds'] / 3600:.1f} h · "
                     + ", ".join(f"{n}× {k}" for k, n in plates.count(it["part"] for it in p["items"]).items()) for i, p in enumerate(pls))


@tool("Tick plates of the print checklist as printed, or untick them. Only when the person says so.", ("numbers", "why"),
      numbers={"type": "array", "items": {"type": "integer", "minimum": 1}, "description": "The numbers print_list gives."}, printed={"type": "boolean"}, why=WHY)
def mark_printed(s, numbers, why, printed=True):
    pr = copy.deepcopy(s["state"].get("print") or {})
    pls = pr.get("plates") or []
    if bad := [n for n in numbers if not 1 <= n <= len(pls)]:
        raise ToolError(f"The checklist has {len(pls)} plates; there is no number {bad[0]}. Nothing was changed.")
    for n in numbers:
        pls[n - 1]["done"] = bool(printed)
    s["state"] = {**s["state"], "print": pr}
    changed_by_assistant(s, why)
    s["told"] = s["rev"]
    return f"{sum(bool(p.get('done')) for p in pls)} of {len(pls)} plates are printed now."


# ---------------------------------------------------------------- the protocol
def check_args(schema, value, name="arguments"):
    """The part of JSON Schema the tools use. An assistant gets a sentence it can act on."""
    if "enum" in schema and not any(value is e or (value == e and type(value) is type(e)) for e in schema["enum"]):
        raise ToolError(f"{name} must be one of {', '.join(map(str, schema['enum']))}, not {value!r}.")
    kind = schema.get("type")
    types = {"object": dict, "array": list, "string": str, "boolean": bool, "integer": int}
    if kind and (not isinstance(value, types[kind]) or (kind == "integer" and isinstance(value, bool))):
        raise ToolError(f"{name} must be of type {kind}.")
    if "minimum" in schema and value < schema["minimum"]:
        raise ToolError(f"{name} must be at least {schema['minimum']}.")
    if kind == "array":
        if len(value) < schema.get("minItems", 0):
            raise ToolError(f"{name} is empty.")
        for i, v in enumerate(value):
            check_args(schema.get("items", {}), v, f"{name}[{i}]")
    if kind == "object":
        props = schema.get("properties", {})
        for k in schema.get("required", []):
            if k not in value:
                raise ToolError(f"{name} needs {k}.")
        for k, v in value.items():
            if k not in props:
                raise ToolError(f"{name} has no {k}; it takes {', '.join(props) or 'nothing'}.")
            check_args(props[k], v, k)


def call_tool(token, params):
    t = next((t for t in TOOLS if t["name"] == params.get("name")), None)
    args = params.get("arguments") or {}
    try:
        if t is None:
            raise ToolError(f"There is no tool {params.get('name')}.")
        check_args(t["inputSchema"], args)
        with LOCK:
            s = SESSIONS[token]
            if s["told"] and s["state"].get("id") != s.get("open") and t["name"] not in ("get_stack", "describe_options"):
                raise ToolError("The person has opened another stack since your last look. Nothing was done. This one is open now:\n" + digest(s))
            text = t["fn"](s, **args)
        return {"content": [{"type": "text", "text": text}], "isError": False}
    except ToolError as e:
        return {"content": [{"type": "text", "text": str(e)}], "isError": True}
    except ValueError as e:  # a setting of the page that cannot work, from compute_bom or plan
        return {"content": [{"type": "text", "text": f"The page's settings need a fix by the person: {e}"}], "isError": True}


def mcp(token, raw):
    """One JSON-RPC message -> (HTTP status, answer or None)."""
    if token not in SESSIONS:
        return 401, {"error": "No page is paired with this token. Open the configurator, press Assistant and use the command it shows."}
    try:
        msg = json.loads(raw)
        method, mid = msg["method"], msg.get("id")
    except (ValueError, KeyError, TypeError):
        return 400, {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "one JSON-RPC message per POST"}}
    if mid is None:
        return 202, None  # a notification
    params = msg.get("params") or {}
    if method == "initialize":
        asked = params.get("protocolVersion")
        result = {"protocolVersion": asked if asked in PROTOCOLS else PROTOCOLS[0], "capabilities": {"tools": {}},
                  "serverInfo": {"name": "vault-configurator", "version": "1"}, "instructions": INSTRUCTIONS}
    elif method == "ping":
        result = {}
    elif method == "tools/list":
        result = {"tools": [{k: v for k, v in t.items() if k != "fn"} for t in TOOLS]}
    elif method == "tools/call":
        result = call_tool(token, params)
    else:
        return 200, {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"unknown method {method}"}}
    return 200, {"jsonrpc": "2.0", "id": mid, "result": result}


load()
