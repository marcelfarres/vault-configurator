# VAULT configurator

Compose a [VAULT](https://www.ussadesign.com/pages/vault) stack, get every printed part and bolt, and
export one print-ready multi-plate 3MF project per printer. Runs on your own computer or NAS against
**your own copy** of the USSA Design archive; it ships none of the designer's files.

[![A tour of the configurator, sped up: compose a stack in 3D, see the parts with filament and time, preview the plates, export, tick printed plates, let an assistant change the stack](docs/media/tour-preview.webp)](https://marcelfarres.github.io/vault-configurator/#video)

**Watch it** at normal speed with captions: the two-minute [tour](https://marcelfarres.github.io/vault-configurator/#video)
on the project page, or download the clips on [composing a stack](docs/media/stack.mp4),
[parts](docs/media/parts.mp4), [plates and export](docs/media/export.mp4),
[the Print tab and hardware](docs/media/print.mp4) and [the AI assistant](docs/media/assistant.mp4).
Re-made with `scripts/media/record.py`.

## Why

The archive is about 800 STL files in family folders (`S5`, `L²`, `Universal`, `Modifications` …) plus the
PDF manual. Building one cart means finding the right file for every module, box, facade, runner, key,
latch, hinge and handle across those folders, counting how many of each, and setting up each file in
the slicer. This tool does that from the stack you compose:

| With the archive alone | With the configurator |
|---|---|
| No way to see the stack before printing; the manuals show examples | *Your* stack in 3D, from your own part files in your colours, and a to-scale front drawing |
| Pick each file by hand from a dozen folders; a two-bay L layer needs an L² body, S boxes, S facades and runner parts from three places | Every part resolved for your exact layout, size and depth (tested on 18,620 stack combinations) |
| Count pieces per module, then add up shared parts (runners, keys, latches, springs) yourself | Identical parts joined across modules and layers: one row, one total, packed together |
| Material and time unknown until you slice every file | Total filament per colour and print time for the whole stack before printing (demo cart: 127 pieces, ≈7.3 kg, ≈4.4 kg in the main colour) |
| Set printer, process and filament with colour in every file | Each 3MF opens with printer, process preset and your filaments and colours already set |
| Arrange plates by hand, colour changes mid-plate | Single-colour plates packed densely per printer, oversize parts across the diagonal, every piece checked on its plate |

## 1 · Stack

Layers top-down like the drawing: drawers or sustainers, S/M/L/XL and two-bay layers, facade split,
interior, lock, geared rails, manual support braces, roofs and every modification. Rules are the
designer's. Click any option for a plain explanation with the manual page and the real parts of *your*
size; click a part to spin it in 3D. Import the site's "Your build" PDF or its saved JSON.

**My stacks**, above the tabs, keeps as many stacks as you like. Each one saves itself in your browser after
every change, with its part colours, its printed plates and the hardware you have. **Duplicate** makes a copy
to try a change on. Two browser tabs can have two stacks open. Printers, filaments and presets are the same
for all stacks. The stacks stay in that browser: use **Save as file** for a backup, another computer or
another person, and **Open a file** to get it back as a stack of its own.

The stack is shown in **3D**, put together from your own part files in your filament colours. Drag to
turn it, look at it from the front, the back or straight on, and save the picture. The first time, a
part takes some seconds (the XL modules about half a minute): the server makes a small copy of it and
keeps that in `cache/light/`. **Front drawing** shows the flat drawing with the names of the layers;
it also works without internet access and without WebGL. The pull-out handle is drawn simply; pegboards, wall
mounts, module connectors, casters and the stationary handle are left out, and the page says so.

![The stack in 3D](docs/media/stack.jpg)
![Help with the manual page and the real parts](docs/media/help.jpg)
![Any part in 3D](docs/media/viewer.jpg)

## 2 · Parts & hardware

Every printed piece with its picture in its colour, weight, time, size and which printer fits it, and
the bolt / rod / bearing list. Tick the hardware you have; a link per item opens a search with the right
size and screw head in the store you choose. Colours come from the designer's renders (body, drawer inside, locks
and handles, accent, TPU) and can be changed for the whole stack, a module, a part group or a single part.

![Parts and hardware](docs/media/parts.jpg)

## 3 · Plates & export

Printers picked from a list (every Bambu Lab model, the H2D/H2C/X2D once per nozzle, popular Prusa, Creality,
Anycubic, Elegoo, Qidi and others) or typed in by bed size (bed, Z, "no tall parts" for a bed-slinger),
filaments as colour slots (optionally from your Spoolman spools), what prints in which colour, then export: one 3MF project per printer with named
plates, one named object per piece, printer, process preset and filaments with your colours.
Every plate is one colour; parts are packed densely and the packed group is centred on the bed (in the
nozzle's reach), oversize parts go across the diagonal, support braces stand against their module, and
parts the manual prints with supports (facades, keys, runner guides, locks and hinges, wheel discs, top handle) get supports enabled on that object,
and modules get them only where the manual shows them: the tabs near the foot of a
drawer module. A sustainer body has no such tabs; a support blocker in the project keeps the slicer from filling its
divider slots with supports. A printer with more than 36 plates gets several files (`_part1of2`), because Bambu Studio cannot open more in one. Optionally tune a process preset per part group with test plates.
The export writes nothing and tells you why when a part has no file in the archive or when no plate can
be planned. A setting that cannot work (a bed of 0 mm, a negative part spacing) shows a message that names the field.

![Colours and filaments](docs/media/colours.jpg)
![Plates per printer](docs/media/export.jpg)

Opens as a project in Bambu Studio, OrcaSlicer and Anycubic Slicer Next. Export for the slicer you use (choose it for
each printer): OrcaSlicer loads only the shapes, without presets, colours and supports, from a file made for Bambu Studio.

| Bambu Studio (H2C) | Anycubic Slicer Next (Kobra X) | OrcaSlicer |
|---|---|---|
| ![](docs/media/slicer-bambu-studio.jpg) | ![](docs/media/slicer-anycubic.jpg) | ![](docs/media/slicer-orca.jpg) |

## 4 · Print

After an export, this tab lists every plate with its number in the slicer, its file, filament, time and a
drawing of where each part lies. Tick a plate when it is printed: the tab shows the pieces, hours and grams
that are left. If you change the stack later, export again: what is printed stays out of the new plates.
The checklist is saved in your browser and in the stack file.

![The Print tab: plates to tick, what is left](docs/media/print.jpg)

## Assistant (MCP)

Claude Code, or another AI assistant that speaks MCP, can build and change the stack in your page with you.

1. Press **Assistant** at the top, then **Connect an assistant**. The page shows one command.
2. Run that command once in a terminal. For another assistant, use the address and the header under it.
3. Ask, for example: "Make an S cart on wheels, 4 layers, with two small drawers at the bottom. How many plates is it?"

The assistant reads the stack, adds, changes, moves and removes layers, sets the roof and modifications,
lists parts and hardware, plans plates, exports the 3MF files and ticks printed plates when you tell it.
It can only build what the page can build: a layer that does not fit the base is refused with the reason.
You see each change at once, with its reason and **Undo**. If you both change something, your change wins.
Changes it makes while the page is closed wait for you. It works on the stack that is open, in the tab you used
last. When you open another stack, it has to look at that one before it can change anything.

![A change by the assistant, with its reason and Undo](docs/media/assistant.jpg)

It works the same on your computer and on a server, at the address the page has. The command holds a key to
your stack: who has it can change that stack until you press **Disconnect**. The tool has no login of its
own, so do not put a server on a public address.

## Run

The page is in English. Use the language menu in the top-right corner to change to another
language (now Simplified Chinese). The browser keeps the choice. A change of language keeps your
inputs, the help, the plate previews and running exports. Part file names, printer models, preset
names and exported files keep their original names.

You need the VAULT archive you bought: the folder with `01. DRAWERS`, `02. SUSTAINERS`,
`03. MODIFICATIONS` and the PDF manual. The November 2026 download and the earlier ones both work.
If a folder is missing, for example because an inner zip was not unpacked, the page names it. It is read in place and never copied. At first start the help
pages are extracted from your PDFs and the render sheets fetched from ussadesign.com, and every STL
is measured and pictured once in the background (a few minutes of one CPU core at the lowest priority,
paused while you use the page; kept in `cache/`, so later starts skip it).

**One click, on your own computer** (no server, no Python install). Download this repository
(green **Code** button, **Download ZIP**, or `git clone`) and double-click the starter for your system:

| System | Starter |
|---|---|
| Windows | `Start VAULT (Windows).bat` |
| macOS | `Start VAULT (Mac).command` (the first time: right-click, **Open**) |
| Linux | `Start VAULT (Linux).sh` |

The first start offers to install [uv](https://docs.astral.sh/uv/), which fetches Python and the
libraries into your user folder, then asks once for your archive folder and remembers it in
`archive-path.txt` (delete that file to choose another). Your browser opens at http://localhost:8765.
Windows may warn that the file is from an unknown publisher: choose **More info**, then **Run anyway**.
A git checkout updates itself at each start. Running on the PC with your slicers lets it read your
Bambu Studio, OrcaSlicer and Anycubic Slicer Next presets.

**Docker** (PC or NAS):

```bash
VAULT_ARCHIVE=/path/to/VAULT docker compose up -d     # http://localhost:8765
```

**NAS with a stack manager** (Dockhand, Portainer): paste [`deploy/compose.yaml`](deploy/compose.yaml),
set `VAULT_ARCHIVE` to the dataset that holds the archive. The image is
`ghcr.io/marcelfarres/vault-configurator:latest`, built on every push; `pull_policy: always` means a
forced redeploy (`deploy/update-nas.cmd`) picks up the newest version. Step by step: [deploy/README.md](deploy/README.md).

Each export can be downloaded as one zip (3MFs, BOM.md, stack.json). On a server (Docker, NAS, or any
page not opened on the Windows PC running it) the download starts by itself; on that PC, "open folder"
shows the files in Explorer. When the server has no slicer installed, you send your slicer presets
from the browser: Plates tab → "Slicer, nozzle and presets" → pick your `BambuStudio`,
`AnycubicSlicerNext` or `OrcaSlicer` settings folder (the page lists where it is on Windows, macOS and
Linux). Pick it again after changing presets. A failed upload keeps the presets sent before.
**Open a file** also takes the stack.json of an export.

**Plain Python** (3.11+ with `numpy`, `pypdf` and `pillow`):
`VAULT_ARCHIVE=/path/to/VAULT python -X utf8 server.py`.

Printers: the H2C is used as 325 × 320 × 320 mm, what one nozzle reaches. L-family parts are 329.6 mm
wide: 1U/2U modules, backbones and wall mounts go across the diagonal; L 4U modules, the L 4U sustainer
body, the L4F facade and wall mount cannot be printed on it, and the Stack tab says so with the dimension
and the limit. USSA's own printer check on the VAULT page gives the same answer (L 4U: H2S or A2L only).

## Tests

- `node --test tests/test_i18n.cjs` checks the languages: English is the default, every language
  translates all text of the page markup, and messages keep their numbers and names. It needs
  Node.js only, no archive.
- `tests/test_stack_parts.py` composes every layout × height × option (18,620 stacks) and fails if any
  part does not resolve to an archive file; it also lists which files no stack reaches (only
  alternative lengths and duplicates).
- `tests/test_export_inside.py` exports representative stacks for each printer mode through the real
  export, reads every 3MF back the way the slicer does and fails if any piece leaves its plate or the
  piece count does not add up. The same read-back runs at the end of every export in the app.
- `tests/test_assistant.py` plays both sides, a page and an MCP client, over HTTP: build, change, refuse
  what cannot be built, both at once, a server restart, the print checklist, another stack opened.
- `tests/test_page_stacks.py <url>` uses the real page in Chrome (needs Playwright): several stacks, two tabs, an
  export that ends after another stack was opened, the assistant, files, delete.
- `tests/test_server_guards.py` checks that settings that cannot work are refused with the field name,
  that an export with unfiled parts or no plates writes nothing, and that another website open in the same
  browser can neither start work nor open a folder. It needs no archive.
- `deploy/smoke_test.py <url>` checks a running instance end to end (used after each NAS update).
- Each module has a self-check: `python -X utf8 {catalog,mesh,plates,presets,assets_bootstrap}.py`.

The Python integration tests need the archive: set `VAULT_ARCHIVE` to its folder (a network share works).

## Files

- `catalog.py` – stack → parts/hardware rules, part groups, colour roles, PDF import
- `mesh.py` – STL reader, alignment, stats cache, thumbnails, small copies for the 3D view, multi-plate 3MF writer
- `stack3d.js` – the stack in 3D: where each part goes, and the view (three.js)
- `assistant.py` – the MCP server: the tools an AI assistant gets, and the state it shares with the page
- `support_reach.json` – how far each part's supports stand out, measured in Bambu Studio and OrcaSlicer by
  `scripts/measure_supports.py`; the packer keeps that room free
- `plates.py` – printer assignment, MaxRects + diagonal + brace packing, export, test plates
- `presets.py` – slicer presets, per-object overrides, project config
- `assets_bootstrap.py` – help pages from the owner's PDFs, render sheets from the site
- `server.py` + `index.html` – the app; `site_print_data.json` – the designer's print-time sheet
- `i18n.js` – the language engine; `i18n/<code>.js` – one file per language (`i18n/zh-CN.js`)

### Add a language

1. Copy `i18n/zh-CN.js` to `i18n/<code>.js`, for example `i18n/de.js`.
2. Change the first line to `const de = VaultI18n.language('de', 'Deutsch');` and use `de.add` and `de.rule`.
3. Translate each value. The keys are the English text on the page: do not change them.
4. Add `<script src="/i18n/de.js"></script>` after the other language files in `index.html`.
5. Run `node --test tests/test_i18n.cjs`. It lists all page text that has no translation.
6. Open the page with `?i18n=check` and use every tab. Text with no translation shows in ⟦brackets⟧.
   `VaultI18n.missing()` in the browser console lists it.

A text that is the same in the language (a product name) gets an entry with the same value. When you
add English text to the page, add its translation to each language file in the same change. Names from
files, presets, printers and users go through `raw` and are never translated.
- `Start VAULT (*)` + `start.sh` – one-click starters (uv, archive folder picker)
- `deploy/compose.yaml` – NAS stack; `scripts/media/shoot.py` – refreshes the screenshots above

## License

The configurator's code is free software under the [GNU AGPL v3](LICENSE): you may use, change and share
it, and if you offer a changed version to others over a network you must share its source too.

The license covers this tool only. VAULT, its STL files, manuals, renders and the print data in
`site_print_data.json` belong to USSA Design and are not part of it; the tool works only with the archive
you bought. Not affiliated with USSA Design.
