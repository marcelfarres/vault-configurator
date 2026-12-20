"""Several stacks in the real page: each saves itself, two tabs and the assistant keep to their own one.

Needs a running tool, Google Chrome and Playwright. It uses a browser profile of its own, so your stacks are safe.
Run:  uv run --with playwright python -X utf8 tests/test_page_stacks.py http://localhost:8765"""
import json
import os
import re
import sys
import tempfile
import urllib.request

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765"


def opened(page):
    page.goto(URL)
    page.wait_for_function("state && document.querySelector('#stackPick').options.length")
    return page


def stacks(page):
    return page.eval_on_selector_all("#stackPick option", "o => o.map(x => x.textContent)")


def name(page, value):
    page.fill("#name", value)
    page.press("#name", "Tab")


def current(page):
    return page.evaluate("[state.stack.name, state.stack.layers.length]")


def tool(key, tool_name, **args):
    req = urllib.request.Request(URL + "/mcp", json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool_name, "arguments": args}}).encode(),
                                 {"Content-Type": "application/json", "Accept": "application/json", "Authorization": "Bearer " + key})
    return json.load(urllib.request.urlopen(req))["result"]


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        ctx = browser.new_context()
        a = opened(ctx.new_page())
        a.on("dialog", lambda d: d.accept())
        errors = []
        a.on("pageerror", lambda e: errors.append(str(e)))

        # an old page kept one stack under one key: it is still there, and in the list
        a.evaluate("""() => { const s = JSON.parse(JSON.stringify(state)); delete s.id; s.stack.name = 'from-before'; s.stack.layers = [newLayer()]; save = () => {};
            localStorage.clear(); sessionStorage.clear(); localStorage.setItem('vault-configurator', JSON.stringify(s)); }""")
        opened(a)
        assert stacks(a) == ["from-before · S5 · 1 layer"], stacks(a)

        # a second stack; the first one stays as it was
        a.click("#stackNew")
        name(a, "cart")
        a.click("#addLayer"), a.click("#addLayer")
        a.evaluate("state.print = {printed: {}, plates: [{file: 'a.3mf', printer: 'h2c', number: 1, bed: [325, 320], slot: 0, grams: 5, seconds: 60, done: true, items: [{part: 'P', file: 'p.stl', x: 0, y: 0, rot: 0, w: 9, d: 9}]}]}; save()")
        assert stacks(a) == ["cart · S5 · 2 layers", "from-before · S5 · 1 layer"], stacks(a)
        a.select_option("#stackPick", index=1)
        assert current(a) == ["from-before", 1] and a.evaluate("state.print") is None
        a.select_option("#stackPick", index=0)
        assert current(a) == ["cart", 2] and a.evaluate("state.print.plates.length") == 1

        # a copy starts with nothing printed; a reload keeps the stack
        a.click("#stackCopy")
        assert current(a) == ["cart-2", 2] and a.evaluate("state.print") is None
        opened(a)
        assert current(a) == ["cart-2", 2]

        # two tabs, two stacks; what one saves shows in the other
        b = opened(ctx.new_page())
        b.select_option("#stackPick", label="from-before · S5 · 1 layer")
        b.click("#addLayer")
        a.click("#addLayer")
        assert current(a) == ["cart-2", 3] and current(b) == ["from-before", 2]
        a.wait_for_function("[...document.querySelector('#stackPick').options].some(o => o.textContent === 'from-before · S5 · 2 layers')")
        opened(a), opened(b)
        assert current(a) == ["cart-2", 3] and current(b) == ["from-before", 2]
        b.evaluate("state.settings.spacing = 7; renderSetup(); changed()")
        a.wait_for_function("state.settings.spacing === 7 && document.querySelector('#spacing').value === '7'")

        # an export that ends after the person opened another stack: its checklist goes to its own stack
        a.route("**/api/export", lambda r: r.fulfill(json={}))
        a.route("**/api/export_status", lambda r: r.fulfill(json={"running": False, "percent": 100, "msg": "", "result": {
            "plan": {"plates": []}, "files": [], "zip": "x.zip", "folder": "x", "seconds": 1, "print": {"plates": [], "printed": {"mark|0": 1}}}}))
        a.evaluate("META.canOpenFolder = true; runExport('/api/export', {}, document.querySelector('#exportStatus'), document.querySelector('#exportBtn')); null")
        first = a.evaluate("state.id")
        a.select_option("#stackPick", index=0)
        a.wait_for_function("id => (storedStack(id).print || {printed: {}}).printed['mark|0'] === 1", arg=first)
        assert a.evaluate("(state.print || {printed: {}}).printed['mark|0']") is None
        a.unroute("**/api/export"), a.unroute("**/api/export_status")

        # the assistant: it changes the stack it has read, and is told when the person opens another one
        a.bring_to_front()
        a.click("#aiOpen"), a.click("#aiConnect")
        key = re.search(r"Bearer (\w+)", a.inner_text("#aiCommand"))[1]
        a.wait_for_function("AI.sent != null")
        assert 'stack "cart"' in tool(key, "get_stack")["content"][0]["text"]
        a.select_option("#stackPick", label="from-before · S5 · 2 layers")
        a.wait_for_function("AI.sent === hash(aiState())")
        refused = tool(key, "remove_layer", layer_number=1, why="test")
        assert refused["isError"] and "another stack" in refused["content"][0]["text"] and 'from-before' in refused["content"][0]["text"], refused
        assert not tool(key, "remove_layer", layer_number=1, why="test")["isError"]
        a.wait_for_function("state.stack.layers.length === 1")
        assert a.locator("#aiLog button").count() == 2
        a.select_option("#stackPick", index=0)
        assert a.locator("#aiLog button").count() == 0 and current(a) == ["cart", 2]  # no Undo of another stack

        # the other tab takes the assistant over, and does not get this tab's stack
        b.evaluate("aiClaim()")
        b.wait_for_function("AI.sent === hash(aiState())")
        a.wait_for_timeout(3500)
        assert current(a) == ["cart", 2] and current(b)[0] == "from-before", (current(a), current(b))

        # file: save, open as a stack of its own
        with a.expect_download() as d:
            a.click("#saveStack")
        path = os.path.join(tempfile.mkdtemp(), "cart.json")
        d.value.save_as(path)
        a.set_input_files("#loadStack", path)
        a.wait_for_function("state.stack.name === 'cart-3'")
        assert current(a) == ["cart-3", 2]

        # delete: one, then all of them
        a.click("#stackDelete")
        assert not any(s.startswith("cart-3") for s in stacks(a)), stacks(a)
        for _ in range(len(stacks(a))):
            a.click("#stackDelete")
        assert stacks(a) == ["my-vault · empty"], stacks(a)
        for page in (a, b):  # the assistant is off for both tabs
            page.evaluate("aiClaim(); if (AI.token) document.querySelector('#aiStop').click()")
        assert not errors, errors
        browser.close()
    print("test_page_stacks ok")


if __name__ == "__main__":
    main()
