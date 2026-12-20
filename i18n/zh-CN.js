/* Simplified Chinese. Strings are keyed by the exact English text; rules translate text with numbers or names.
 * Technical identifiers (file names, printer models, preset names) stay as they are. */
const zh = VaultI18n.language('zh-CN', '简体中文');

zh.add({
  'VAULT configurator': 'VAULT 配置器',
  'stack composer · bill of materials · 3MF plate export': '堆叠配置 · 物料清单 · 3MF 打印盘导出',
  'Stack': '堆叠配置', 'Parts & hardware': '零件与五金', 'Plates & export': '打印盘与导出',
  'Name': '名称', 'Depth': '深度', '+ Add layer on top': '+ 在顶部添加一层', 'Start over': '重新开始',
  'Layers are listed top-down, like the drawing: the last card is the base layer.': '层按示意图从上到下排列：最后一张卡片为底层。',
  'Explain an option when you click it, in the Help box under the drawing': '点击选项时，在示意图下方的帮助框中显示说明',
  'Roof': '顶板', 'Type': '类型', 'none': '无', 'Gridfinity grid roof': 'Gridfinity 网格顶板',
  'Table roof': '平面顶板', 'Bowl roof': '托盘顶板', 'Under-table mount roof': '桌下安装顶板',
  'Heavyweight roof (L/XL)': '重载顶板（L/XL）', 'Top handle (grid roof)': '顶部提手（网格顶板）',
  'Modifications': '附加组件', "(designer's advice: 2U right above the base and right below the roof)": '（设计师建议：底座上方和顶板下方均使用 2U 模块）',
  'Base': '底座', 'Wheels': '车轮', 'Feet': '支脚', 'Casters (hardware only)': '脚轮（仅五金件）',
  'Backbone': '背板', 'wide (family width)': '宽背板（与系列同宽）', 'universal (2 per layer)': '通用背板（每层 2 块）',
  'Pull-out handle': '伸缩拉杆', 'Stationary handle': '固定把手', 'Module connectors': '模块连接件', 'Pegboard': '洞洞板', 'Wall mounts': '壁挂件',
  'Import a stack from ussadesign.com (Compose a stack)': '从 ussadesign.com 导入堆叠配置（Compose a stack）',
  'on the VAULT page press': '在 VAULT 页面点击', 'Export': '导出',
  '(the site prints its "Your build" summary as a PDF) and load that file here. The PDF lists modules and facades but not their order or the depth, so check the layer order afterwards.': '（网站会将“Your build”配置摘要保存为 PDF），然后在此加载该文件。PDF 仅包含模块和面板，不包含顺序和深度，导入后请检查层顺序。',
  'or open DevTools → Console on the VAULT page, run': '也可在 VAULT 页面打开开发者工具 → 控制台，运行',
  'and paste the result (keeps the layer order).': '并粘贴结果（保留层顺序）。', 'Import layers': '导入层', 'What you are building': '配置预览',
  "Front view built from the designer's own render sheets, as on ussadesign.com (original finish); roof, base, wheels and handle are drawn to the same scale around it. Parts mounted on the back (backbone, pegboards, wall mounts, connectors, stationary handle) appear in a separate BACK view.": '正视图使用设计师在 ussadesign.com 上的原始渲染图（原始配色），顶板、底座、车轮和把手按相同比例绘制。安装在背面的背板、洞洞板、壁挂件、连接件和固定把手在单独的背视图中显示。',
  'Help': '帮助', 'Click a dotted option on the left (or open its list): what each choice gives you, the real parts in your size and the manual page appear here.': '点击左侧带点状下划线的选项（或展开列表），此处将显示选项说明、对应尺寸的实际零件和手册页面。',
  'Totals': '汇总', 'Printed parts': '打印零件',
  "Colour = which filament slot prints the part. Tagged by default from the designer's renders; set the whole stack or one module at once here, or a single part in its row.": '颜色决定使用哪个耗材槽位打印零件。默认按设计师渲染图分配；可统一设置整个堆叠、单个模块，也可逐行设置零件。',
  'Drawer parts': '抽屉零件', 'Sustainer parts': '翻盖箱零件', 'Colour for ALL parts': '全部零件的颜色',
  'Join identical parts across layers (one row per part, quantities added up)': '合并各层的相同零件（每种零件一行，数量累加）',
  'Quantities follow the stack (divider and pegboard counts are set on the Stack tab). Click any picture to open the part in 3D.': '数量由堆叠配置决定（隔板和洞洞板数量在“堆叠配置”页设置）。点击图片可查看零件的 3D 模型。',
  'Part': '零件', 'Group': '分组', 'Qty': '数量', 'Colour': '颜色', 'time': '时间', 'size mm': '尺寸（mm）', 'fits': '适用打印机',
  'Hardware': '五金件', 'Item': '项目', 'Where': '用途', 'Step 1 · Printers': '第 1 步 · 打印机',
  'Use': '启用', 'Printer': '打印机', 'Bed X': '平台 X', 'Bed Y': '平台 Y', 'No tall parts': '限制高零件',
  'Max part height': '零件高度上限', 'Add printer': '添加打印机', 'Slicer, nozzle and presets per printer': '各打印机的切片软件、喷嘴与预设',
  'Slicer': '切片软件', 'Profile': '配置', 'Nozzle': '喷嘴', 'Machine preset': '打印机预设', 'Default process preset': '默认工艺预设',
  'Presets are read from the slicers\' own folders (your presets first). "0.20mm" in a process preset name is the layer height, not the nozzle; the nozzle is the column before it. The exported file is a full project: it opens with this machine, this process preset and the filaments from step 2 already set, with your colours. H2C bed is 325 × 320 × 320: what one nozzle alone reaches.': '从切片软件的配置目录读取预设（优先显示用户预设）。工艺预设名中的“0.20mm”是层高，喷嘴直径在前一列。导出文件为完整项目，已设置打印机、工艺及第 2 步中的耗材和颜色。H2C 的可用空间为 325 × 320 × 320 mm，即单个喷嘴的覆盖范围。',
  'Step 2 · Filaments & colours': '第 2 步 · 耗材与颜色',
  'Connect to Spoolman first (optional): fills the slots below from your real spools': '连接 Spoolman（可选）：使用实际料卷填充下方槽位',
  'Server': '服务器', 'Load spools': '加载料卷',
  "Per slot: pick the filament (brand · material), then one of the colours you have of it. The slot's colour, material and name follow.": '每个槽位先选择耗材（品牌 · 材料），再选择已有颜色，槽位的颜色、材料和名称会随之更新。',
  'Slot': '槽位', 'Filament': '耗材', 'Colour you own': '已有颜色',
  "Colour slots: pick the colour, then the material (written into the 3MF; the slicer's filament preset is chosen from it). A name is optional. Slots no part of this stack uses are hidden.": '颜色槽位：先选择颜色，再选择材料（写入 3MF，并用于选择切片软件的耗材预设）。名称可选。当前堆叠未使用的槽位会隐藏。',
  'Material': '材料', 'Name (optional)': '名称（可选）', 'Prints': '打印内容', 'Filament preset per printer (slicer)': '各打印机的耗材预设（切片软件）',
  'What prints in which colour': '零件颜色分配',
  "Every part is tagged with a colour role from the designer's renders. Pick the filament for each role; the pictures show real parts of your stack in that colour.": '每个零件按设计师渲染图分配颜色角色。为各角色选择耗材；图片会显示当前堆叠中使用该颜色的实际零件。',
  'Colour role': '颜色角色', 'Parts of your stack': '当前堆叠的零件',
  'Give a whole part group another colour (e.g. all facades in the accent colour)': '为整组零件指定其他颜色（例如将所有面板设为点缀色）',
  'Each row is one group of parts in your stack, pictured in the colour they get right now. Choose a colour role in the last column to move the whole group to another filament; "keep" leaves the designer\'s tagging.': '每行对应当前堆叠中的一组零件，图片显示当前颜色。在最后一列选择颜色角色，即可为整组更换耗材；选择“保留”则沿用设计师的分配。',
  'Part group': '零件分组', 'Parts, in their current colour': '零件及当前颜色', 'Change the whole group to': '整组更改为',
  'Step 3 · Plates & export': '第 3 步 · 打印盘与导出',
  'Preview plates': '预览打印盘', 'Export 3MF': '导出 3MF',
  'Packing and estimate options': '排版与估算选项', 'Send parts to': '零件分配至',
  'all printers (balance print time)': '所有打印机（平衡打印时间）', 'Group plates by': '打印盘分组方式',
  'colour · fewest plates (recommended)': '按颜色 · 最少打印盘（推荐）', 'module and colour': '按模块与颜色',
  'Part spacing': '零件间距', 'Bed edge': '平台边缘留空', "Weight estimate uses the process preset's walls and infill": '使用工艺预设中的壁数和填充率估算重量',
  'Shell': '壳体厚度', 'Infill': '填充率', 'Seconds per gram': '每克打印秒数',
  "time guess for parts the designer's sheet does not cover; depends on your speeds, not in the preset": '用于估算设计师数据表未涵盖的零件耗时；取决于打印速度，不从预设读取',
  'Step 4 · Tune a process preset per part group (optional)': '第 4 步 · 按零件分组调整工艺预设（可选）',
  'Tick': '勾选', 'test': '测试', 'on the groups you want to tune, press': '需要调试的分组，然后点击',
  'Export test plates': '导出测试盘',
  ": each printer gets a TEST file with one plate per group holding one of each part (an assembly's parts together). Tune and save a preset in the slicer, press": '：每台打印机生成一个 TEST 文件，每组占一盘，各零件各放一个（同一装配的零件放在一起）。在切片软件中调整并保存预设，点击',
  'Rescan presets': '重新扫描预设', ', pick it here; the real export then applies it. Per-part rows override the group.': '，在此选择后，正式导出时便会应用。单个零件的设置优先于分组设置。',
  'Test': '测试', 'Group / part': '分组 / 零件', 'drag to orbit · wheel to zoom · right-drag to pan': '拖动旋转 · 滚轮缩放 · 右键拖动平移', 'Close': '关闭',
  'No layers yet. The first layer is the base and sets the family (S, M, L or XL) for the whole stack.': '尚未添加层。第一层为底层，决定整个堆叠的尺寸系列（S、M、L 或 XL）。',
  'Add a layer to see what you are building.': '添加一层以查看配置预览。',
  'L width · two S bays': 'L 宽度 · 两个 S 仓位', 'XL width · S + M bays': 'XL 宽度 · S + M 仓位',
  'move up': '上移', 'move down': '下移', 'Width': '宽度', 'Height': '高度', 'Facades': '面板组合',
  'Interior': '内部结构', 'Lock': '锁定方式', 'labels': '标签', 'geared rails': '齿条', 'manual support wall': '手动支撑壁',
  'baseplate · 1 handle': '底板 · 1 个提手', 'baseplate · 2 handles': '底板 · 2 个提手',
  'Width dividers': '宽向隔板数量', 'Depth dividers': '深向隔板数量', 'full drawer height': '与抽屉等高',
  'BACK (what is bolted on the rear)': '背视图（背面安装的组件）', 'wheels Ø160, TPU tyres, M16 axle': 'Ø160 车轮、TPU 轮胎、M16 车轴',
  'hidden key (flush, drawn as a disc)': '隐藏锁（齐平，图中以圆盘表示）', 'no lock (drawn as a plain disc)': '无锁（图中以光滑圆盘表示）',
  'grid roof + top handle': '网格顶板 + 顶部提手', '4 casters, M8 (hardware)': '4 个 M8 脚轮（五金件）',
  'pull-out handle, M16 rods (on the backbone)': '伸缩拉杆、M16 杆（安装在背板上）',
  '(inherit)': '（继承）', '(no presets found)': '（未找到预设）', 'your presets': '用户预设', 'system presets': '系统预设',
  'remove this printer': '移除此打印机', 'choose a printer…': '选择打印机…', 'Custom printer (type its bed size in the new row)': '自定义打印机（在新行中输入平台尺寸）',
  'click to open in 3D': '点击查看 3D 模型', 'e.g. Elegoo rapid PETG': '例如 Elegoo rapid PETG',
  'pick a filament first': '请先选择耗材', '(filament: brand · material)': '（耗材：品牌 · 材料）',
  "Enter the server URL and press Load spools; each slot can then take a spool's name, colour and material.": '输入服务器地址并点击“加载料卷”，随后可将料卷名称、颜色和材料应用到各槽位。',
  'build a stack first': '请先配置堆叠', 'Build a stack first.': '请先配置堆叠。',
  'keep (as tagged by the designer)': '保留（沿用设计师分配）', '(printer default)': '（打印机默认）', '(group)': '（跟随分组）',
  'Computing parts and geometry… (first run reads the STL files; later runs are instant)': '正在计算零件与几何数据…（首次需读取 STL 文件，之后会使用缓存）',
  'filament, all parts': '全部零件耗材', 'print time (sheet + estimate)': '打印时间（数据表 + 估算）',
  '(as tagged / mixed)': '（默认分配 / 混合）', '(as tagged / mixed) — set whole module': '（默认分配 / 混合）— 设置整个模块', '(as tagged)': '（默认分配）',
  'file missing': '文件缺失', 'no process preset found for the biggest printer; manual values used': '未找到最大打印机的工艺预设，使用手动设置',
  'open folder': '打开文件夹', 'Starting…': '正在启动…', 'Planning…': '正在排版…', 'planning…': '正在排版…',
  'Tick at least one group.': '请至少勾选一个分组。', 'loading…': '正在加载…', 'reading…': '正在读取…', 'done': '完成',
  'loading three.js…': '正在加载 three.js…', 'loading part…': '正在加载零件…',
  'No VAULT archive found: no STL files are indexed. Close the window, delete archive-path.txt and start again to choose the folder holding "01. DRAWERS" (Docker: mount it at /archive).': '未找到 VAULT 素材包，尚未索引任何 STL 文件。请关闭窗口，删除 archive-path.txt 并重新启动，选择包含“01. DRAWERS”的文件夹（Docker：挂载到 /archive）。',
});

zh.add({
  'main body': '主体', 'drawer inside': '抽屉内部', 'locks & handles': '锁具与把手', 'accent': '点缀色',
  'main': '主体', 'knob': '锁具与把手', 'tpu': 'TPU', 'drawers': '抽屉', 'sustainers': '翻盖箱',
  '(not found)': '（未找到）',
  'wide': '宽背板', 'universal': '通用背板', 'module connectors': '模块连接件', 'wall mounts': '壁挂件',
  'Drill the 2F board holes before use.': '使用前请先钻通 2F 背板上的孔。',
  'The USSA pegboard panels themselves are a separate product: https://www.ussadesign.com/products/multifunctional-bench': 'USSA 洞洞板本体需要另购：https://www.ussadesign.com/products/multifunctional-bench',
  'Fits an IKEA Skådis board (not included).': '适用于 IKEA Skådis 洞洞板（不含板材）。',
  'Sustainer lid. Split version used: one-piece file does not fit the enabled printers.': '翻盖箱盖。使用分体版本：整体文件超出已启用打印机的打印范围。',
  'all parts ready': '所有零件已就绪', 'slicer defaults': '切片软件默认值', 'placed diagonally': '已沿对角线放置',
  'fits no enabled printer (see the Stack tab warning for the reason)': '所有已启用的打印机均无法容纳（原因见“堆叠配置”页的警告）',
  'its module is not printed, so the brace is pointless': '对应模块不打印，无需打印支撑',
});

// Anchored templates translate only application-generated messages. Captured
// names/paths/numbers remain untouched; nested application phrases are explicit.
(() => {
  const t = value => VaultI18n.translate(value);
  const rule = (pattern, render) => zh.rule(pattern, render);
  const group = value => t(value);
  rule(/^• (.*)$/, message => '• ' + t(message));
  rule(/^⚠ (.*)$/s, message => '⚠ ' + t(message));
  rule(/^(.*) \(pictures: (.*)\)$/s, (description, context) => `${t(description)}（图片：${t(context)}）`);
  rule(/^(L width · two S bays|XL width · S \+ M bays) \((.*?) body, (.*?) boxes\)$/, (layout, body, boxes) => `${t(layout)}（${body} 外壳，${boxes} 盒体）`);
  rule(/^Layer (\d+)( · base \(bottom\)| · top)? — (.*?) · (\d+)U · (Drawers|Sustainers)$/, (n, position, layout, height, type) => `第 ${n} 层${position === ' · base (bottom)' ? ' · 底层' : position ? ' · 顶层' : ''} — ${t(layout)} · ${height}U · ${t(type)}`);
  rule(/^Layer (\d+) · (.*?) (\d+) · (\d+)U (drawers|sustainers)$/, (n, layout, depth, height, type) => `第 ${n} 层 · ${t(layout)} 深度 ${depth} · ${height}U ${t(type)}`);
  rule(/^Bay (\d+) \((.*?)\) Facades$/, (n, family) => `仓位 ${n}（${family}）面板组合`);
  rule(/^(\d+)U (box|facade)$/, (n, kind) => `${n}U ${t(kind)}`);
  rule(/^bay (\d+): (\d+)U facade$/, (bay, n) => `仓位 ${bay}：${n}U 面板`);
  rule(/^brace for depth (\d+)$/, depth => `深度 ${depth} 的支撑`);
  rule(/^([SMLX]+\d+) base$/, family => `${family} 底座`);
  rule(/^backbone \((wide|universal)\)$/, kind => `背板（${t(kind)}）`);
  rule(/^(IKEA Skadis|USSA) pegboards$/, brand => `${brand} 洞洞板`);
  rule(/^(.*?) mm \(W × D × H, without wheels and handle\) · depth (\d+) × 42 mm grid$/, (size, depth) => `${size} mm（宽 × 深 × 高，不含车轮和把手）· 深度 ${depth} × 42 mm 网格`);
  rule(/^(\d+)h (\d+)m$/, (h, m) => `${h} 小时 ${m} 分钟`);
  rule(/^≈(\d+h \d+m)$/, time => '≈' + t(time));
  rule(/^(.*?) mm · ([\d,]+) triangles$/, (size, n) => `${size} mm · ${n} 个三角面`);
  rule(/^viewer failed: (.*)$/s, error => '查看器加载失败：' + error);
  rule(/^Could not parse: (.*)$/s, error => '无法解析：' + error);
  rule(/^(\d+) \(all\)$/, z => `${z}（全部）`);
  rule(/^(.*?) only$/, printer => `仅 ${printer}`);
  rule(/^(.*?) \(not installed\)$/, slicer => `${slicer}（未安装）`);
  rule(/^(.*?\))(, \d+U)$/, (context, height) => `${t(context)}${height}`);
  rule(/^· (\d+) keys$/, n => `· ${n} 项设置`);
  rule(/^(.*?) · (\d+) keys$/, (preset, n) => `${preset} · ${n} 项设置`);
  rule(/^(.*?) \(not found\)$/, preset => `${preset}（未找到）`);
  rule(/^(.*?) (#[\da-fA-F]{6}) · (\d+) spools?, ([\d.]+) g left$/, (name, color, n, g) => `${name} ${color} · ${n} 卷，剩余 ${g} g`);
  rule(/^(.*?) · (\d+) colours$/, (filament, n) => `${filament} · ${n} 种颜色`);
  rule(/^slot (\d+)$/, n => `槽位 ${n}`);
  // A part group's role names are application metadata, filament names are user data.
  rule(/^(\d+) layers?$/, n => `${n} 层`);
  rule(/^(main body|drawer inside|locks & handles|accent|TPU tyres) → (.*)$/, (role, name) => `${t(role)} → ${name}`);
  rule(/^(\d+) parts · now (.*)$/, (n, name) => `${n} 种零件 · 当前使用 ${name}`);
  rule(/^· (\d+) parts$/, n => `· ${n} 种零件`);
  rule(/^printed pieces · (\d+) files$/, n => `打印件 · ${n} 个文件`);
  rule(/^(.*?) \((main|box|knob|accent|tpu)\)$/, (name, role) => `${name}（${({main:'主体',box:'抽屉内部',knob:'锁具与把手',accent:'点缀色',tpu:'TPU'})[role]}）`);
  rule(/^in: (.*)$/, groups => '所在层：' + groups);
  rule(/^\* estimated from the mesh \(shell ([\d.]+) mm \+ infill (\d+) %(?:, from the process preset "(.*)")?\); other weights\/times come from the designer's component sheet \(H2S, basic settings\)\.$/, (shell, infill, preset) => `* 根据网格估算（壳体 ${shell} mm + 填充率 ${infill}%${preset ? '，来自工艺预设“' + preset + '”' : ''}）；其余重量和时间来自设计师的零件数据表（H2S，基础设置）。`);
  rule(/^(.*?): (\d+) walls × ([\d.]+) mm = ([\d.]+) mm shell, (\d+) % infill \((.*)\)$/, (printer, walls, line, shell, infill, preset) => `${printer}：${walls} 道壁 × ${line} mm = ${shell} mm 壳体，填充率 ${infill}%（${preset}）`);
  rule(/^✓ (.*?) — (\d+) plates, (\d+) parts(, every piece checked on its plate)?(?:, (\d+) objects with preset overrides)?; filaments: (.*?)(?: · ⚠ (.*))? \(([\d.]+)s\)$/, (file, plates, parts, checked, overrides, filaments, warning, seconds) => `✓ ${file} — ${plates} 个打印盘，${parts} 个零件${checked ? '，已检查每个零件均位于盘内' : ''}${overrides ? `，${overrides} 个对象使用独立预设` : ''}；耗材：${filaments === 'slicer defaults' ? t(filaments) : filaments}${warning ? ' · ⚠ ' + t(warning) : ''}（${seconds} 秒）`);
  rule(/^(.*?): (\d+) plates · ≈(\d+h \d+m)$/, (printer, n, time) => `${printer}：${n} 个打印盘 · ≈${t(time)}`);
  rule(/^(\d+) of (\d+) printed pieces are on plates( — nothing left out|; \d+ NOT exported \(listed below\))(?: · ⚠ (\d+) pieces unaccounted for, report this)?$/, (placed, pieces, remaining, missing) => `${pieces} 个打印件中有 ${placed} 个已排入打印盘${remaining.startsWith(' —') ? ' — 无遗漏' : `；${remaining.match(/\d+/)[0]} 个未导出（见下方）`}${missing ? ` · ⚠ ${missing} 个零件未计入，请反馈此问题` : ''}`);
  rule(/^✗ (\d+)× (.*?) \((.*?) mm\)(?: · (.*?))?: not exported, (.*)$/, (qty, name, size, sourceGroup, reason) => `✗ ${qty}× ${name}（${size} mm）${sourceGroup ? ' · ' + group(sourceGroup) : ''}：未导出，${t(reason)}`);
  rule(/^(.*?)(?: · file (\d+))? · plate (\d+)$/, (printer, file, n) => `${printer}${file ? ` · 文件 ${file}` : ''} · 打印盘 ${n}`);
  rule(/^≈([\d.]+) g · ≈(\d+h \d+m) · max height (\d+) mm$/, (grams, time, height) => `≈${grams} g · ≈${t(time)} · 最大高度 ${height} mm`);
  rule(/^· bed (\d+)% used$/, fill => `· 平台利用率 ${fill}%`);
  rule(/^· placed diagonally$/, () => '· 沿对角线放置');
  rule(/^(\d+)% · (.*)$/s, (percent, message) => `${percent}% · ${t(message)}`);
  rule(/^(\d+) spools$/, n => `${n} 卷耗材`);
  rule(/^(\d+) layers imported\.$/, n => `已导入 ${n} 层。`);
  rule(/^(\d+) STL files indexed(?: · (.*))?$/, (n, progress) => `已索引 ${n} 个 STL 文件${progress ? ' · ' + t(progress) : ''}`);
  rule(/^preparing parts (\d+)\/(\d+)$/, (done, total) => `正在准备零件 ${done}/${total}`);

  // Backend catalog descriptions are translated only on screen, never in the BOM
  // data used as override keys or written into slicer projects and saved stacks.
  rule(/^L(\d+) · ([SMLX]+\d+) (\d+)U drawers(?: \(split (.*?)\))?$/, (n, family, height, split) => `第 ${n} 层 · ${family} ${height}U 抽屉${split ? '（双仓 ' + split + '）' : ''}`);
  rule(/^L(\d+) · ([SMLX]+\d+) (\d+)U sustainer(?: \(bay (\d+)\))?$/, (n, family, height, bay) => `第 ${n} 层 · ${family} ${height}U 翻盖箱${bay ? '（仓位 ' + bay + '）' : ''}`);
  rule(/^Roof · (.*)$/, family => `顶板 · ${family}`);
  rule(/^Layer (\d+)\.(.*)$/s, (n, rest) => `第 ${n} 层。${rest ? t(rest) : ''}`);
  rule(/^Layer (\d+), (USSA Pegboard|IKEA Skadis Pegboard) attachment\.(.*)$/s, (n, brand, rest) => `第 ${n} 层，${brand === 'USSA Pegboard' ? 'USSA' : 'IKEA Skadis'} 洞洞板连接件。${t(rest)}`);
  rule(/^The archive folder is incomplete: no STL files in (.*)\. Unpack the whole download again \(it can be a zip inside a zip\), then restart the tool\.$/, folders => `档案文件夹不完整：以下文件夹中没有 STL 文件：${folders}。请重新完整解压下载文件（压缩包内可能还有压缩包），然后重新启动本工具。`);
  rule(/^File not found: (.*) \((.*)\)$/, (name, hint) => `未找到文件：${name}（${hint}）`);
  rule(/^(.*) does not exist; plain baseplate used\.$/, name => `${name} 不存在；已使用普通底板。`);
  rule(/^Layer (\d+): (.*?) cannot stack on a (.*?) base\.$/, (n, layout, base) => `第 ${n} 层：${layout} 不能叠放在 ${base} 底座上。`);
  rule(/^Layer (\d+): XL-width modules \(XL and S\+M\) only exist in 1U\.$/, n => `第 ${n} 层：XL 宽度模块（XL 和 S+M）仅有 1U 规格。`);
  rule(/^(.*?) (\d+)U (drawers|sustainers) module without a partner for a (.*?) base; placed alone in a two-bay layer\.$/, (family, height, type, base) => `${family} ${height}U ${t(type)}模块缺少与 ${base} 底座匹配的另一模块；已单独放入双仓层。`);
  rule(/^Some facades in the PDF could not be matched to a module: (.*)$/, parts => 'PDF 中部分面板无法匹配模块：' + parts);
  rule(/^(M\d+ x [\d-]+ mm) (bolt|countersunk bolt|hex bolt)$/, (size, kind) => `${size} ${{bolt:'螺栓','countersunk bolt':'沉头螺栓','hex bolt':'六角螺栓'}[kind]}`);
  rule(/^M16 rod (\d+) mm \(axle\)$/, length => `M16 杆 ${length} mm（车轴）`);
  rule(/^(.*?): reading (.*) \((\d+)\/(\d+)\)$/, (printer, part, done, total) => `${printer}：正在读取 ${part}（${done}/${total}）`);
  rule(/^(.*?): writing (.*) \((\d+) plates\)$/, (printer, file, n) => `${printer}：正在写入 ${file}（${n} 个打印盘）`);
  rule(/^(.*?): checking every piece is on its plate$/, printer => `${printer}：正在检查每个零件是否位于盘内`);
  rule(/^(ValueError|RuntimeError): (.*)$/s, (kind, error) => `${kind}: ${t(error)}`);
  rule(/^(\d+) pieces have no file in the archive \(first: (.*)\)\. Nothing was exported\. Check that the archive folder holds the whole VAULT archive\.$/, (n, name) => `${n} 个零件在档案中没有文件（第一个：${name}）。未导出任何内容。请检查档案文件夹是否包含完整的 VAULT 档案。`);
  rule(/^No plates could be planned(?:: (.*) does not fit an export printer)?\. Nothing was exported\.$/, name => `无法规划任何打印盘${name ? `：${name} 无法放入导出打印机` : ''}。未导出任何内容。`);
  rule(/^No test plates could be planned for the selected part groups\. Nothing was exported\.$/, () => '所选零件组无法规划任何测试打印盘。未导出任何内容。');
  rule(/^(.+) bed needs two numbers\.$/, name => `${name} 的打印平台需要两个数字。`);
  const field = what => VaultI18n.has(what) ? t(what) : what;  // a page label (Shell) translates, a printer name does not
  rule(/^(.+) needs a number\.$/, what => `${field(what)} 需要填写数字。`);
  rule(/^(.+) must be above 0\.$/, what => `${field(what)} 必须大于 0。`);
  rule(/^(.+) must be at least 0\.$/, what => `${field(what)} 不能小于 0。`);
  rule(/^(.+) must be at most ([\d.]+)\.$/, (what, max) => `${field(what)} 不能大于 ${max}。`);
  rule(/^preset not found: (.*)$/, names => '未找到预设：' + names);
  rule(/^(.*) · (\d+ piece\(s\) not entirely on their plate: .*)$/, (warning, outside) => `${t(warning)} · ${t(outside)}`);
  rule(/^(\d+) piece\(s\) not entirely on their plate: (.*)$/, (n, parts) => `${n} 个零件超出打印盘：${parts.replace(/ \(plate (\d+), ([\d.]+) mm\)(?=, |$)/g, '（打印盘 $1，超出 $2 mm）')}`);
  rule(/^(.*?): (\d+)× (.*?) \(([\d.]+×[\d.]+×[\d.]+) mm\) cannot be printed\. (.*?)\.(?: It fits a (.*)\.)?$/, (sourceGroup, qty, name, size, reasons, bigger) => `${group(sourceGroup)}：${qty}× ${name}（${size} mm）无法打印。${reasons.split('; ').map(t).join('；')}。${bigger ? '可使用 ' + bigger.replace(/ or a /g, ' 或 ') + '。' : ''}`);
  rule(/^(.*?): ([\d.]+) mm tall, limit ([\d.]+) mm \((no tall parts|Z)\)$/, (printer, height, limit, kind) => `${printer}：高度 ${height} mm，上限 ${limit} mm（${kind === 'Z' ? 'Z' : '限制高零件'}）`);
  rule(/^(.*?): footprint ([\d.]+×[\d.]+) mm does not fit ([\d.]+×[\d.]+) mm( bed|, what one nozzle reaches \(the 330 mm plate is only covered by both nozzles together\))(?:, minus your ([\d.]+) mm edge)?, even rotated$/, (printer, size, bed, nozzle, edge) => `${printer}：占地 ${size} mm，即使旋转也无法放入 ${bed} mm 平台${nozzle === ' bed' ? '' : '（单喷嘴覆盖范围，330 mm 平台需两个喷嘴共同覆盖）'}${edge ? `，另需扣除 ${edge} mm 边缘留空` : ''}`);
})();

// Text added on main after the first translation (server installs, slicer preset upload, stack files)
zh.add({
  // names and values that read the same in Chinese
  'VAULT': 'VAULT', 'Linux': 'Linux', 'Bambu Studio': 'Bambu Studio', 'Anycubic Slicer Next': 'Anycubic Slicer Next',
  'OrcaSlicer': 'OrcaSlicer', 'my-vault': 'my-vault', 'http://192.168.1.10:7912': 'http://192.168.1.10:7912',
  'PDF:': 'PDF：', 'JSON:': 'JSON：',
  'or open DevTools → Console on the VAULT page, run': '也可在 VAULT 页面打开开发者工具 → 控制台，运行',
  'Send your slicer presets to this server': '将切片预设上传到此服务器',
  "This page runs on a server, which has no slicer of its own. Pick a slicer's settings folder on your computer: its printer, process and filament presets (yours and the built-in ones, JSON files only) are copied here. Pick it again whenever you change a preset in the slicer. Your browser asks to confirm the upload of many files.":
    '此页面运行在服务器上，服务器本身没有切片软件。请在你的电脑上选择切片软件的配置目录：其中的打印机、工艺和耗材预设（你的预设和内置预设，仅 JSON 文件）会被复制到这里。每次在切片软件中修改预设后，请重新选择该目录。浏览器会要求确认上传多个文件。',
  "Windows (paste into the folder picker's address bar)": 'Windows（粘贴到文件夹选择器的地址栏）',
  'macOS (⌘⇧G in the picker)': 'macOS（在选择器中按 ⌘⇧G）',
  'On this server': '此服务器上', 'Slicer folder': '切片软件目录',
  'My stacks': '我的堆叠', '+ New stack': '+ 新建堆叠', 'Duplicate': '复制一份', 'Delete': '删除', 'Save as file': '保存为文件', 'Open a file': '打开文件', 'empty': '空',
  'Every change is saved by itself, in this browser.': '每次更改都会自动保存在此浏览器中。',
  'Delete this stack and its checklist of printed plates?': '删除此堆叠及其已打印打印板清单？',
  'Not saved: the storage of this browser is full. Save stacks as files and delete some here.': '未保存：此浏览器的存储空间已满。请将堆叠保存为文件，并在此处删除一些。',
  'the assistant works in another tab; click here to bring it to this stack': '助手正在另一个标签页中工作；点击此处让它处理这个堆叠',
  'none yet': '暂无', 'read from the slicer installed on the server': '读取自服务器上安装的切片软件',
  '(auto: by material)': '（自动：按材料）', 'open folder': '打开文件夹', 'slicer defaults': '切片软件默认',
  'not a stack file (no "stack" with "layers")': '不是堆叠配置文件（缺少带 "layers" 的 "stack"）',
});
zh.rule(/^\(auto: (.*)\)$/, preset => `（自动：${preset}）`);
zh.rule(/^uploaded · (\d+) printers, (\d+) process, (\d+) filament presets$/, (m, p, f) => `已上传 · ${m} 个打印机、${p} 个工艺、${f} 个耗材预设`);
zh.rule(/^done in ([\d.]+)s ·$/, seconds => `已完成，用时 ${seconds} 秒 ·`);
zh.rule(/^files in output\/(.*) ·$/, folder => `文件位于 output/${folder} ·`);
zh.rule(/^no presets in that folder: pick the (.+) folder itself \(see the table\)$/, folders => `该目录中没有预设：请直接选择 ${folders.replace(/, /g, '、')} 目录本身（见上表）`);
zh.rule(/^download (.+)$/, file => `下载 ${file}`);
zh.rule(/^loaded "(.*)" \((\d+) layers\)$/, (name, n) => `已加载“${name}”（${n} 层）`);
zh.rule(/^reading (\d+) files…$/, n => `正在读取 ${n} 个文件…`);
zh.rule(/^sending (\d+) files…$/, n => `正在发送 ${n} 个文件…`);

// Help texts
zh.add({
  "Depth": "深度",
  "Every module is 42 mm per grid unit deep plus 30 mm: 3 = 156 mm … 7 = 324 mm. All layers of a stack share the depth so they stack.": "每个模块的深度为网格单位数 × 42 mm + 30 mm：3 = 156 mm … 7 = 324 mm。同一堆叠的各层深度相同，才能叠放。",
  "Drawers or sustainers": "抽屉或翻盖箱",
  "The two kinds of module in the system:": "系统包含两类模块：",
  "Drawers": "抽屉",
  "A module body with one or more pull-out boxes behind facades with a lock knob.": "模块外壳内装一个或多个可抽出的盒体，面板上带锁定旋钮。",
  "Sustainers": "翻盖箱",
  "A box with a hinged lid (roof) and two latches; flat, with dividers, or sealed compartments.": "带铰链箱盖和两个搭扣的箱体，可选空箱、活动隔板或密封分格。",
  "sustainer body": "翻盖箱体",
  "lid": "箱盖",
  "facade": "面板",
  "Width family": "宽度规格",
  "S 165 mm, M 254 mm, L 330 mm, XL 419 mm. L = two S side by side, XL = S + M, so those pairs can share a layer on an L or XL base.": "S 165 mm、M 254 mm、L 330 mm、XL 419 mm。L = 两个 S 并排，XL = S + M，因此这些组合可在 L 或 XL 底座上共用一层。",
  "Height": "高度",
  "1U = 51.5 mm, 2U = 99.5 mm, 4U = 195.5 mm (no 3U, \"everything divides by 2\"). XL-width modules (XL and the S+M pair) exist only in 1U.": "1U = 51.5 mm、2U = 99.5 mm、4U = 195.5 mm（无 3U，遵循“均可二等分”原则）。XL 宽度模块（XL 及 S+M 组合）仅有 1U。",
  "Drawer interior": "抽屉内部",
  "What goes inside each box:": "每个盒体内可选：",
  "empty": "空置",
  "Nothing extra.": "不添加配件。",
  "Gridfinity baseplate": "Gridfinity 底板",
  "A Gridfinity grid in the bottom of the box for standard bins (S/M also with 1 or 2 lifting handles).": "盒底的 Gridfinity 网格，用于放置标准收纳盒（S/M 规格还可选配 1 或 2 个提手）。",
  "baseplate": "底板",
  "grid dividers": "网格隔板",
  "Snap-together divider walls (20 mm tall or full drawer height) you can rearrange; set how many across and deep.": "可重新组合的卡接隔板（高 20 mm 或与抽屉等高）；可设置横向和纵向数量。",
  "edge piece": "端部件",
  "pin": "连接销",
  "Lock: what each choice gives you": "锁具：各选项说明",
  "The lock sits in the round hole of the facade; turning it makes its teeth grip the box (and the geared rails) so the drawer cannot be pulled out. Three choices:": "锁具装在面板圆孔内，转动后锁齿卡住盒体（及齿条），防止抽屉被拉出。有三种选择：",
  "key": "标准锁钮",
  "The standard knob, sticks out of the facade so you can turn it by hand. Two printed parts: Key + Key Cap (cap hammered on).": "标准旋钮突出于面板，可直接用手转动。包含两个打印件：锁钮和锁钮帽（帽需敲入）。",
  "Key": "锁钮",
  "Key Cap": "锁钮帽",
  "hidden key": "隐藏式锁钮",
  "Same lock, but flush with the facade: nothing sticks out, you turn it with a coin or fingertip. Two printed parts.": "锁定原理相同，但与面板齐平，无突出部分，可用硬币或指尖转动。包含两个打印件。",
  "Hidden key": "隐藏式锁钮",
  "Hidden key part 2": "隐藏式锁钮第二部分",
  "none": "无",
  "No lock printed; the drawer just slides. The facade is the same file and keeps its hole.": "不打印锁具，抽屉可自由滑动。面板仍使用同一文件，保留圆孔。",
  "Geared rails": "锁定齿条",
  "A pair of toothed strips pushed into the top and bottom of the box sides. The key lock's teeth engage them when you turn the knob. Manual: \"use them for extra locking force, or if you are using more than one box per 2F or 4F module\" (there they are required, and the tool adds them automatically). With a single box per module the key alone holds; the rails just make it bite harder.": "一对齿条，压入盒体侧面的上下位置。转动旋钮时，锁齿与齿条啮合。手册建议“需要更大锁紧力，或每个 2F/4F 模块内装多个盒体时使用”（多盒时必须安装，本工具会自动添加）。每个模块仅装一个盒体时，锁钮本身即可锁住；齿条用于增强锁紧力。",
  "rails (pair)": "齿条（一对）",
  "Labels": "标签",
  "A slide-in label plate per facade; write the text on it in the slicer (text tool) before printing.": "每个面板配一个插入式标签板；打印前请在切片软件中用文字工具添加文字。",
  "Label": "标签",
  "Facade split": "面板分割",
  "How the module's front is divided: one full-height box or several smaller boxes, each with its own facade. Listed top to bottom. The facade STLs are per family and height and print with supports on.": "决定模块正面如何分割：一个全高盒体，或多个各带面板的小盒体。按从上到下排列。面板 STL 按宽度和高度规格区分，打印时需开启支撑。",
  "Manual supports": "手动支撑",
  "Modules print standing on their back face, so a 4U module is a tall thin wall. The archive has a sacrificial triangular brace per depth (x3 … x7) that you place against the module on the plate \"for a more stable print experience, especially for tall prints\" (manual). Snap it off after printing. Not the same as the slicer's own supports, which the facades, keys and top handle need (\"Turn On Supports\").": "模块以背面朝下竖立打印，因此 4U 模块会形成高而薄的壁。素材包中为各深度（x3 … x7）提供可拆除的三角支撑，放在打印盘上紧靠模块，以“提高打印稳定性，尤其适合高件”（手册）。打印后掰除。这与切片软件生成的支撑不同；面板、锁钮和顶部提手仍需开启切片支撑（“Turn On Supports”）。",
  "brace for depth {D}": "深度 {D} 的支撑架",
  "Sustainer interior (L / XL)": "翻盖箱内部（L / XL）",
  "The L and XL sustainer bodies come in three versions:": "L 和 XL 翻盖箱体有三种版本：",
  "flat": "空箱",
  "Open box, nothing inside.": "内部无结构的空箱。",
  "dividers": "隔板",
  "Body with slots for movable width and depth dividers; set how many.": "箱体带活动横向和纵向隔板插槽；可设置隔板数量。",
  "dividers body": "隔板箱体",
  "width divider": "横向隔板",
  "sealed": "密封",
  "Fixed, liquid-tight compartments with seal dividers.": "固定分格，配密封隔板，可防止液体渗漏。",
  "sealed body": "密封箱体",
  "seal divider": "密封隔板",
  "A Gridfinity baseplate in the bottom of the box for bins.": "盒底的 Gridfinity 底板，用于放置收纳盒。",
  "Dividers": "隔板",
  "Flat divider walls for S/M sustainers.": "用于 S/M 翻盖箱的平板隔板。",
  "Roof: what each choice gives you": "顶板：各选项说明",
  "The top plate of the stack, in your base family and depth:": "堆叠顶部的盖板，与底座宽度和深度规格一致：",
  "Gridfinity grid roof": "Gridfinity 网格顶板",
  "A Gridfinity grid on top for bins, with an optional carry handle.": "顶部带 Gridfinity 网格，可放收纳盒，并可选配提手。",
  "grid roof": "网格顶板",
  "handle": "提手",
  "Table roof": "平顶板",
  "A flat top.": "平整的顶板。",
  "table roof": "平顶板",
  "Bowl roof": "托盘顶板",
  "A shallow tray on top for small items.": "顶部为浅托盘，用于放置小物件。",
  "bowl roof": "托盘顶板",
  "Under-table mount roof": "桌下安装顶板",
  "Screws to the underside of a table; the stack slides on from below.": "用螺钉固定在桌面底部；堆叠组件从下方滑入安装。",
  "under-table roof": "桌下顶板",
  "Heavyweight roof": "重载顶板",
  "Thick roof with two bins and a handle; L and XL only.": "带两个收纳格和提手的重载顶板；仅适用于 L 和 XL。",
  "heavyweight roof": "重载顶板",
  "insert": "内衬盒",
  "Top handle": "顶部提手",
  "Top Handle": "顶部提手",
  "Modifications": "扩展配件",
  "Parts that turn the stack into a cart or wall unit: base with axle, wheels, feet, backbone with handles, pegboards, wall mounts.": "可将堆叠改为推车或壁挂单元的配件：带轮轴的底座、车轮、支脚、带把手的背板、洞洞板和壁挂件。",
  "Base": "底座",
  "A thick bottom slab under the lowest module, in your base family and depth. Holds the M16 axle for the wheels and has M8 holes for casters.": "位于最底层模块下方的加厚底板，与底座宽度和深度规格一致。可安装车轮的 M16 轮轴，并带 M8 脚轮安装孔。",
  "base": "底座",
  "Wheels": "车轮",
  "Two Ø160 wheels: printed disc, cover and bushing, TPU tyre, 6205ZZ bearing and a shaft collar on the M16 rod through the base (a jig presses the bushings on).": "两个 Ø160 车轮：打印轮盘、轮盖和衬套，配 TPU 轮胎、6205ZZ 轴承，以及装在贯穿底座的 M16 杆上的轴环（使用压装夹具安装衬套）。",
  "Disk": "轮盘",
  "Cover": "轮盖",
  "Tyre (TPU)": "轮胎（TPU）",
  "Bushing": "衬套",
  "Designer's advice": "设计师建议",
  "\"We highly recommend using a 2F module after the base and ending with a 2F module before the roof\" (manual, Modifications 7/15 and 10/15).": "“强烈建议在底座上方使用 2F 模块，并在顶板下方以 2F 模块收尾”（手册 Modifications 7/15 和 10/15）。",
  "Feet": "支脚",
  "A rear foot block bolted under the base so the cart stands level on its two wheels (2 × M6 90 mm). One per stack, in the family width.": "用螺栓固定在底座后下方的支脚，使双轮推车能水平站立（2 × M6 90 mm）。每组堆叠一个，宽度与所选规格一致。",
  "feet": "支脚",
  "Casters": "脚轮",
  "Instead of wheels: four M8 casters screwed into the base. Hardware only, nothing to print.": "用四个 M8 脚轮替代双轮，旋入底座固定。仅需五金，无需打印件。",
  "Backbone": "背板",
  "Vertical boards bolted to the back of the modules that tie the stack together and carry the handle, pegboards and wall mounts. Shown in the BACK view of the drawing.": "用螺栓固定在模块背面的竖直板件，将各层连接起来，并承载把手、洞洞板和壁挂件。见图中的背视图（BACK）。",
  "Modules just stack; no handle, pegboard or wall mount possible.": "模块仅叠放，无法安装把手、洞洞板或壁挂件。",
  "wide (family width)": "宽背板（与模块等宽）",
  "One board per layer, as wide as the module (S/M/L/XL; 2F boards for 2U, two for 4U).": "每层一块与模块等宽的背板（S/M/L/XL；2U 用 2F 背板，4U 用两块）。",
  "wide backbone": "宽背板",
  "universal (2 per layer)": "通用背板（每层 2 块）",
  "Two narrow boards per layer that fit every width, leaving the middle free for pegboards.": "每层两块窄背板，适配所有宽度，中间留空用于安装洞洞板。",
  "Universal 2F backbone": "通用 2F 背板",
  "Pull-out handle": "伸缩拉杆",
  "Telescopic trolley handle on two M16 rods sliding in the backbone, locked with knobs.": "行李车式伸缩把手，两根 M16 杆在背板内滑动，通过旋钮锁定。",
  "L Pull-out Handle": "L 伸缩拉杆",
  "Lock knob": "锁定旋钮",
  "Stationary handle": "固定把手",
  "Fixed grab handle bolted through the backbone (8 × M4 60 mm).": "用螺栓贯穿背板固定的把手（8 × M4 60 mm）。",
  "L Stationary Handle": "L 固定把手",
  "Module connectors": "模块连接件",
  "Small clips that join neighbouring modules through the backbone holes.": "通过背板孔连接相邻模块的小卡扣。",
  "Connector 1F": "1F 连接件",
  "Connector 2F": "2F 连接件",
  "Pegboard": "洞洞板",
  "Attachment rails on the backbone that hold a pegboard panel on the back of the stack. The archive holds only the attachments: the panel itself you buy or print separately.": "安装在背板上的连接导轨，用于在堆叠背面固定洞洞板。素材包仅包含连接件；板材需另购或自行打印。",
  "USSA": "USSA",
  "Attachment for the designer's own pegboard. The panel is a separate product you have to buy: ussadesign.com/products/multifunctional-bench": "用于设计师自有洞洞板的连接件。板材需单独购买：ussadesign.com/products/multifunctional-bench",
  "USSA attachment": "USSA 连接件",
  "IKEA Skadis": "IKEA Skadis",
  "Attachment for an IKEA Skådis board (bought at IKEA).": "适用于 IKEA Skådis 洞洞板的连接件（板材在 IKEA 购买）。",
  "Skadis attachment": "Skadis 连接件",
  "Wall mounts": "壁挂件",
  "A mounting plate per layer plus wall brackets, so the stack hangs on a wall.": "每层一块安装板，配合墙面支架将堆叠挂在墙上。",
  "wall mount": "壁挂件",
  "Second part (wall)": "第二部分（墙面侧）",
  "No tall parts": "不打印高件",
  "Tick for a bed-slinger: parts taller than the limit (modules stand 146–324 mm tall) go to the other printer.": "移动热床打印机可勾选此项：超过高度限制的零件（模块竖立高度为 146–324 mm）交给另一台打印机。",
  "Max part height": "零件最大高度",
  "Tallest part this printer may print; defaults to its Z height.": "此打印机允许打印的零件最大高度；默认为其 Z 轴高度。",
  "Send parts to": "零件分配到",
  "Balance the estimated print time over all enabled printers, or send everything to one printer.": "按预计打印时间均衡分配到所有已启用打印机，或全部交给一台打印机。",
  "Add printer": "添加打印机",
  "Pick a printer to add a row for it. Dual-nozzle Bambus are listed once per nozzle: each nozzle alone reaches only part of the plate, and the exported file sends every filament to that nozzle. \"Custom printer\" adds a row where you type the name and bed size; × removes a printer.": "选择打印机以添加一行。双喷嘴 Bambu 按喷嘴分别列出：单个喷嘴只能覆盖打印盘的一部分，导出文件会将所有耗材分配给该喷嘴。“自定义打印机”会添加可输入名称和打印尺寸的一行；× 可移除打印机。",
  "Group plates by": "排板分组依据",
  "Colour: all parts of a colour on a printer share plates, fewest plates. Module: a module's parts of one colour stay together.": "颜色：同一打印机上同色零件共用打印盘，板数最少。模块：同一模块的同色零件放在一起。",
  "Part spacing": "零件间距",
  "Gap between parts on a plate.": "同一打印盘上零件之间的间隙。",
  "Bed edge": "打印盘边距",
  "Keep-out margin at the bed edge (the slicer already handles its own exclusion zones).": "打印盘边缘的预留距离（切片软件会自行处理其禁入区域）。",
  "Machine preset": "打印机预设",
  "The printer profile written into the project file (usually \"<printer> <nozzle> nozzle\").": "写入项目文件的打印机配置（通常为“<printer> <nozzle> nozzle”）。",
  "Default process preset": "默认工艺预设",
  "The process preset the project opens with. Parts assigned another preset carry their differences as per-object settings.": "打开项目时使用的工艺预设。分配了其他预设的零件，会将差异保存为单个对象设置。",
  "Spoolman": "Spoolman",
  "URL of your Spoolman server; \"Load spools\" lists your spools so you can pick one per slot (name, colour and material are filled in).": "Spoolman 服务器的 URL；点击“加载料卷”可列出料卷，并为各槽位选择料卷（自动填入名称、颜色和材料）。",
  "Each stack keeps its own layers, part colours, checklist of printed plates and hardware at home. It saves itself in this browser after every change. Printers, filaments and presets are the same for all stacks. Two browser tabs can have two stacks open. A file is for a backup, another computer or another person; the stack.json in an export opens too.": "每个堆叠都有自己的层、零件颜色、已打印打印板清单和已有五金件。每次更改后都会自动保存在此浏览器中。打印机、耗材和预设由所有堆叠共用。两个浏览器标签页可以分别打开两个堆叠。文件用于备份、换电脑或分享给他人；导出结果中的 stack.json 也可以打开。",
  "Colour roles": "颜色角色",
  "Every part has a colour role from the designer's renders: main body, drawer inside, locks & handles, accent, TPU. Map each role to a filament slot; two roles on one slot share plates.": "每个零件按设计师渲染图分配颜色角色：主体、抽屉内部、锁具与把手、点缀色、TPU。将各角色映射到耗材槽位；共用槽位的角色会共用打印盘。",
  "Colour per part group": "按零件组设置颜色",
  "Override the role of a whole part group, e.g. print all facades in the accent colour or all hinges in the main colour.": "覆盖整组零件的颜色角色，例如将所有面板设为点缀色，或将所有铰链设为主体色。",
  "Estimate": "估算",
  "Where the designer's sheet has no number: every surface gets the shell thickness, the rest of the volume the infill fraction (fitted to the sheet within ±4 %).": "设计师数据表未提供数值时：各表面按壳厚计算，其余体积按填充率计算（与数据表拟合误差在 ±4 % 以内）。",
  "Drawer parts": "抽屉零件",
  "All parts of one drawer module, named as in the archive.": "一个抽屉模块的全部零件，名称与素材包一致。",
  "Sustainer parts": "翻盖箱零件",
  "All parts of one sustainer module.": "一个翻盖箱模块的全部零件。",
  "module body": "模块外壳",
  "Facade cap": "面板端盖",
  "main body (modules, facades, roofs, base)": "主体（模块、面板、顶板、底座）",
  "drawer inside (boxes, runner slides, dividers, baseplates)": "抽屉内部（盒体、滑轨滑块、隔板、底板）",
  "locks & handles (locks, hinges, lock knob, handles, labels, backbone, feet)": "锁具与把手（锁扣、铰链、锁钮、把手、标签、背板、支脚）",
  "accent (latches, springs, geared rails, stoppers, hinge rods)": "点缀色（搭扣、弹簧、齿条、限位块、铰链销）",
  "TPU tyres": "TPU 轮胎",
  "tyre (TPU)": "轮胎（TPU）",
  "module": "模块",
  "lock mechanism": "锁定机构",
  "runners": "滑轨",
  "hinges & locks": "铰链与锁具",
  "roof": "顶板",
  "box": "盒体",
  "base & wheels": "底座与车轮",
  "backbone & handles": "背板与把手",
  "pegboard": "洞洞板",
  "manual supports": "手动支撑",
  "other": "其他",
  "Split version used: one-piece file does not fit the enabled printers.": "使用分体版本：整体文件超出已启用打印机的打印范围。",
  "Joins the split parts.": "用于连接分体零件。",
  "Two-bay module (L²/XL² family).": "双仓模块（L²/XL² 规格）。",
  "L²/XL² centre-runner accessory; quantity assumed 1.": "L²/XL² 中央滑轨配件；暂按 1 个计算。",
  "File holds the latch pair; one per bay.": "文件包含一对搭扣；每仓一份。",
  "Sacrificial brace printed beside the standing module (one per module print, snapped off afterwards).": "在竖立模块旁打印的可拆支撑（每次打印模块需一个，打印后掰除）。",
  "Print with supports on.": "打印时开启支撑。",
  "One per runner slide.": "每条滑轨滑块一个。",
  "Supports on.": "开启支撑。",
  "File holds both springs for one facade.": "文件包含一个面板所需的两个弹簧。",
  "Slide-in label; add text in the slicer.": "插入式标签；请在切片软件中添加文字。",
  "Geared lock rails (pair). Required when a module holds more than one box; optional otherwise.": "锁定齿条（一对）。一个模块内有多个盒体时必须使用；其余情况可选。",
  "Width-wise divider; count is your choice.": "横向隔板；数量自定。",
  "Depth-wise divider; count is your choice.": "纵向隔板；数量自定。",
  "One per divider end (assumed).": "暂按每个隔板端部一个计算。",
  "One per crossing (assumed); 'pin_tight' variant also exists.": "暂按每个交点一个计算；另有 'pin_tight' 版本。",
  "Sustainer lid.": "翻盖箱盖。",
  "Hinge pin set for both hinges.": "两个铰链所需的销轴套件。",
  "Count is your choice.": "数量自定。",
  "Three seal dividers as in the naming sheet.": "按命名表配置三个密封隔板。",
  "Heavyweight roof only exists for L and XL; roof skipped.": "重载顶板仅适用于 L 和 XL；已跳过顶板。",
  "'Cut' version chosen: the full XL roof does not fit the enabled printers.": "已选择 'Cut' 分体版本：完整 XL 顶板超出已启用打印机的打印范围。",
  "Quantity assumed 2 (one per bin).": "暂按 2 个计算（每格一个）。",
  "Print in TPU, 7 walls.": "使用 TPU 打印，壁层数设为 7。",
  "Assembly jig for the bushings.": "用于安装衬套的夹具。",
  "Optional module-to-module connector, 2 per joint assumed.": "可选的模块间连接件，暂按每处连接两个计算。",
  "Designer's advice for carts: use a 2U module right above the base and a 2U module right below the roof.": "设计师对推车的建议：底座正上方和顶板正下方均使用 2U 模块。",
  "USSA pegboard: the archive only has the attachment rails; the pegboard panels are a separate product (https://www.ussadesign.com/products/multifunctional-bench).": "USSA 洞洞板：素材包仅含连接导轨，洞洞板需另购（https://www.ussadesign.com/products/multifunctional-bench）。",
  "IKEA Skadis pegboard: the archive only has the attachment rails; the board comes from IKEA.": "IKEA Skadis 洞洞板：素材包仅含连接导轨，板材需在 IKEA 购买。",
  "Two per mount (assumed).": "暂按每个安装座两个计算。",
  "No layers yet.": "尚未添加层。",
  "No 'Modules required' table found in this PDF.": "此 PDF 中未找到 'Modules required' 表格。",
  "The site PDF has no layer order and no depth: reorder the layers and set the depth.": "网站 PDF 不含层序和深度：请调整各层顺序并设置深度。",
  "M4 x 14 mm bolt": "M4 x 14 mm 螺栓",
  "M4 x 10 mm bolt": "M4 x 10 mm 螺栓",
  "M4 x 20 mm bolt": "M4 x 20 mm 螺栓",
  "M4 x 25 mm bolt": "M4 x 25 mm 螺栓",
  "M4 x 40 mm bolt": "M4 x 40 mm 螺栓",
  "M4 x 60 mm bolt": "M4 x 60 mm 螺栓",
  "M4 x 60-100 mm bolt": "M4 x 60-100 mm 螺栓",
  "M6 x 90 mm bolt": "M6 x 90 mm 螺栓",
  "M6 x 50 mm countersunk bolt": "M6 x 50 mm 沉头螺栓",
  "M6 x 30 mm countersunk bolt": "M6 x 30 mm 沉头螺栓",
  "M6 x 35 mm hex bolt": "M6 x 35 mm 六角头螺栓",
  "M6x8x8 heat insert": "M6x8x8 热熔螺母",
  "M16 rod, tower height (pull-out handle)": "M16 杆，长度与堆叠高度一致（伸缩拉杆）",
  "Caster with M8 bolt": "带 M8 螺栓的脚轮",
  "6205ZZ bearing (25x52x15)": "6205ZZ 轴承（25x52x15）",
  "SCSAW shaft collar 16d 35D 10mm": "SCSAW 轴环 16d 35D 10mm",
  "per drawer facade": "每个抽屉面板",
  "per sustainer": "每个翻盖箱",
  "roof handle": "顶板提手",
  "casters mode": "脚轮模式",
  "wheels": "车轮",
  "6 per wheel": "每个车轮 6 个",
  "per wheel": "每个车轮",
  "per foot": "每个支脚",
  "per backbone board": "每块背板",
  "pull-out handle": "伸缩拉杆",
  "cut to tower height": "切至堆叠高度",
  "stationary handle": "固定把手",
  "per pegboard": "每块洞洞板",
  "Mods · base": "扩展 · 底座",
  "Mods · backbone": "扩展 · 背板",
  "Mods · pull-out handle": "扩展 · 伸缩拉杆",
  "Mods · stationary handle": "扩展 · 固定把手",
  "Mods · pegboard": "扩展 · 洞洞板",
  "Mods · wall mount": "扩展 · 壁挂件",
  "no Spoolman URL": "未填写 Spoolman URL",
  "unknown part": "未知零件",
  "not found": "未找到",
  "an export is already running": "已有导出任务正在进行",
  "planning…": "正在规划…",
  "done": "完成",
  "no slicer preset chosen for this printer; opened file keeps the slicer's current presets": "未为此打印机选择切片预设；打开文件后将沿用切片软件当前的预设",
  "1U box": "1U 盒体",
  "1U facade": "1U 面板",
  "bay 1: 1U facade": "仓 1：1U 面板",
  "bay 2: 1U facade": "仓 2：1U 面板",
  "2U box": "2U 盒体",
  "2U facade": "2U 面板",
  "bay 1: 2U facade": "仓 1：2U 面板",
  "bay 2: 2U facade": "仓 2：2U 面板",
  "4U box": "4U 盒体",
  "4U facade": "4U 面板",
  "bay 1: 4U facade": "仓 1：4U 面板",
  "bay 2: 4U facade": "仓 2：4U 面板"
});

// November 2026 archive: new parts, supports as in the manual, 36 plates per file
zh.add({
  'standard': '标准', 'taller (61 mm)': '加高（61 mm）', 'taller': '加高',
  'One 3MF project per printer, several plates inside, every plate a single filament. Above 36 plates, the most Bambu Studio and OrcaSlicer open, the printer gets a second file. Parts of one colour are packed together (MaxRects, 90° rotation allowed); the biggest parts go to the biggest printer.':
    '每台打印机一个 3MF 项目，内含多个打印盘，每盘只用一种耗材。超过 36 盘（Bambu Studio 和 OrcaSlicer 能打开的上限）时，该打印机会得到第二个文件。同色零件集中排版（MaxRects，允许旋转 90°）；最大的零件分配给最大的打印机。',
  'Carry handle bolted through the grid roof (2 × M6 50 mm). The taller one is 61 mm high instead of 51 mm, with more room for the hand; only newer downloads have it.':
    '用螺栓穿过网格顶板固定的提手（2 × M6 50 mm）。加高款高 61 mm（标准款 51 mm），手部空间更大；仅较新的下载包含此文件。',
  '(The picture for this comes from the PDF manual in your archive folder, which was not found there or could not be read.)': '（此图片来自档案文件夹中的 PDF 手册，但未找到该手册或无法读取。）',
  'remove this layer': '删除此层',
  "The archive's updated box ('Upd').": '档案中的更新版盒体（“Upd”）。',
  'One per side for each unit of box height: 2 for 1F, 4 for 2F, 8 for 4F.': '盒体每单位高度每侧一个：1F 为 2 个，2F 为 4 个，4F 为 8 个。',
  'One per side for each unit of box height: 2 for 1F, 4 for 2F, 8 for 4F. Supports on.': '盒体每单位高度每侧一个：1F 为 2 个，2F 为 4 个，4F 为 8 个。打印时开启支撑。',
  "Clips the two box halves together, one per side (assumed). A 'Tall' version is in the same folder.": '连接盒体两半的卡扣，每侧一个（推测）。同一文件夹中还有 “Tall” 版本。',
  'File holds both hinges. Supports on.': '文件内含两个铰链。打印时开启支撑。',
  'File holds both hinge tops. Supports on.': '文件内含两个铰链上片。打印时开启支撑。',
  'One wide top for both hinges. Supports on.': '两个铰链共用一个宽上片。打印时开启支撑。',
  'One per rod.': '每根杆一个。', 'File holds both covers.': '文件内含两个盖片。',
  'pull-out handle: 4 in the grip, 1 in each knob': '拉杆把手：握把内 4 个，每个旋钮内 1 个',
  'The printer chosen in "Send parts to" is not enabled. Enable it or choose another one.': '“零件发送到”中选择的打印机未启用。请启用它或选择其他打印机。',
});

zh.add({
  'Print': '打印', 'Assistant': 'AI 助手', 'Assistant ✓': 'AI 助手 ✓', 'Assistant:': 'AI 助手：', 'Connect an assistant': '连接助手', 'Disconnect': '断开连接', 'Copy': '复制', '✓ copied': '✓ 已复制', 'Undo': '撤销', 'hide this line': '隐藏此行',
  'Let your own AI assistant (Claude Code, or another one that speaks MCP) build and change this stack with you. You see each change here with its reason, and you can undo it. The assistant works only on the stack that is open; nothing is sent anywhere until you connect one.': '让你自己的 AI 助手（Claude Code 或其他支持 MCP 的助手）和你一起搭建、修改这个堆叠。每次修改及其原因都会显示在这里，并且可以撤销。助手只能操作当前打开的堆叠；在你连接助手之前，不会发送任何内容。',
  'Claude Code: paste this in a terminal, then start Claude Code and ask for example "make a 4-layer S cart with wheels".': 'Claude Code：把下面的命令粘贴到终端中运行，然后启动 Claude Code，例如输入“make a 4-layer S cart with wheels”。',
  'Other assistants: add an MCP server of type "streamable HTTP" with this address and header.': '其他助手：添加一个类型为“streamable HTTP”的 MCP 服务器，使用以下地址和请求头。',
  'ready: waiting for the assistant': '已就绪：等待助手连接', '✓ connected: the assistant has read this stack': '✓ 已连接：助手已读取此堆叠',
  'Hardware to buy': '需要购买的五金件', 'Have it': '已有', 'Buy': '购买', 'search': '搜索', 'Search in': '搜索商店',
  'A link opens a search for the item. Check size, head type and pack quantity before you buy.': '链接会打开该物品的搜索页面。购买前请核对尺寸、头型和每包数量。',
  'These links are affiliate links: the maker of this tool gets a small part of what you pay, and your price stays the same.': '这些是联盟推广链接：本工具作者会获得你付款金额的一小部分，你支付的价格不变。',
  'Progress': '进度', 'Show': '显示', 'all plates': '全部打印板', 'to print': '待打印', 'printed': '已打印', '✓ printed': '✓ 已打印', 'plates printed': '已打印的打印板', 'pieces printed': '已打印的零件', 'print time left': '剩余打印时间', 'filament left': '剩余耗材用量',
  'Start the checklist again': '重新开始清单', 'Untick every plate and forget what is printed?': '取消所有勾选并清除已打印记录？', 'This also clears the checklist of printed plates. Start over?': '这也会清除已打印打印板的清单。确定重新开始？',
  'Export the stack in tab 3 first. Then every plate is listed here, and you tick the ones that are printed.': '请先在第 3 个标签页导出堆叠。之后每块打印板都会列在这里，打印完成后勾选即可。',
});
zh.rule(/^Plate (\d+)$/, n => `打印板 ${n}`);
zh.rule(/^(\d+) of (\d+) items are at home$/, (n, all) => `${all} 种物品中已有 ${n} 种`);
zh.rule(/^(\d+) pieces were printed from an earlier export\.$/, n => `之前的导出中已打印 ${n} 个零件。`);
zh.rule(/^(?:⚠ )?The stack changed after this export: (\d+) pieces are on no plate\. Export again in tab 3; what is printed is left out\.$/, n => `导出后堆叠有改动：有 ${n} 个零件不在任何打印板上。请在第 3 个标签页重新导出；已打印的零件会被排除。`);
zh.rule(/^leave out the (\d+) pieces that are printed already \(untick to export everything; the checklist then starts again\)$/, n => `排除已打印的 ${n} 个零件（取消勾选则导出全部，清单会重新开始）`);
zh.rule(/^✗ no connection to the server: (.*)$/, e => `✗ 无法连接服务器：${e}`);

zh.add({
  '3D': '3D', 'Front drawing': '正面图', 'from the front': '从正面看', 'from the back': '从背面看', 'straight on': '正视', 'Save picture': '保存图片', 'Your stack in 3D': '你的堆叠（3D）',
  'Your own part files in your colours. Drag to turn, wheel to zoom, right-drag to move.': '使用你自己的零件文件和颜色。拖动旋转，滚轮缩放，右键拖动平移。',
  'drawn simply or left out in 3D:': '3D 中简化或未显示：', 'stationary handle': '固定把手', 'wall mounts': '壁挂件', 'pegboards': '洞洞板', 'pull-out handle': '拉杆把手', 'casters': '脚轮', 'module connectors': '模块连接件',
});
zh.rule(/^preparing parts (\d+)\/(\d+)… \(the first time takes some seconds per part\)$/, (n, all) => `正在准备零件 ${n}/${all}…（首次每个零件需要几秒）`);
zh.rule(/^⚠ (\d+) parts could not be loaded$/, n => `⚠ ${n} 个零件无法加载`);
zh.rule(/^3D is not available here: (.*)$/, e => `此处无法使用 3D：${e}`);
