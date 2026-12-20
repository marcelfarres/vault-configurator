/* The stack in 3D, put together from the owner's own part files (light copies of them: server.py /light/).
 * Every module, facade, roof and base shares one frame once a part that lies turned on the print bed is turned back:
 * x = width, -y = up, +z = front. All sizes are mm, measured on the November 2026 files. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

const WIDTH = {S: 164.8, M: 254, L: 329.6, XL: 418.8}, BAYS = {S: ['S'], M: ['M'], L: ['L'], XL: ['XL'], SS: ['S', 'S'], SM: ['S', 'M']};
const TONGUE = 4.9;  // the top tongue of a module, sustainer lid or base goes into the part above it
const WHEEL_R = 80, AXLE = {up: 20.1, back: 30}, BACK = 33;
const geometries = new Map();  // file -> promise of its geometry

async function load(file) {
  const r = await fetch('/light/' + encodeURIComponent(file));
  if (!r.ok) throw new Error(r.statusText);
  const b = await r.arrayBuffer(), [nv, nf] = new Uint32Array(b, 0, 2), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, 8, nv * 3), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + nv * 12, nf * 3), 1));
  g.computeBoundingBox();
  const s = g.boundingBox.max, wide = v => Object.values(WIDTH).some(w => Math.abs(w - v) < 1.5);
  if (wide(s.y) && !wide(s.x)) { g.rotateZ(-Math.PI / 2); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0); }
  const c = toCreasedNormals(g, 0.6);
  c.computeBoundingBox();
  return c;
}
const geometry = file => { if (!geometries.has(file)) { const p = load(file); p.catch(() => geometries.delete(file)); geometries.set(file, p); } return geometries.get(file); };

/* ---- where each part goes: [file, role, function(size) -> matrix that puts the part's corner-at-zero mesh in the world].
 * World: x right, y up, z towards the front; the back of the modules is z = 0 and the middle of the stack x = 0. */
const upright = (x, y, z) => s => new THREE.Matrix4().makeRotationZ(Math.PI).setPosition(x + s.x / 2, y + s.y, z);  // the common frame: middle x, bottom y, back z
const basis = (a, b, c, at) => {
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...a), new THREE.Vector3(...b), new THREE.Vector3(...c));
  if (m.determinant() < 0) throw new Error('a mirrored part');
  return m.setPosition(...at);
};

export function layout(stack, parts) {
  const out = [], notes = new Set(), layers = stack.layers, depth = 156.1 + (stack.depth - 3) * 42 - 10, mods = stack.mods || {}, roof = stack.roof || {};
  const fam = {SS: 'L', SM: 'XL'}[layers[0].layout] || layers[0].layout, W = WIDTH[fam];
  const find = (group, re) => parts.find(p => p.group.startsWith(group) && re.test(p.name) && p.file);
  const put = (p, matrix, box) => { if (p) out.push({file: p.file, role: p.role, matrix}); else if (box) out.push({box, role: 'main'}); };
  // one piece, or the two halves a smaller printer makes of it: Part 1 is the back, Part 2 the front
  const whole2 = (group, name, at, box) => {
    const halves = [1, 2].map(n => find(group, new RegExp(`${name} Part ${n}`)));
    if (halves[1]) halves.forEach((p, n) => put(p, at(n * 162.05))); else put(find(group, new RegExp(`${name}(?!.*Connector)`)), at(0), box);
  };
  let y = 0;
  if (mods.base) {
    whole2('', '^\\w+ Base', z => upright(0, 0, z), {size: [W, 47, depth + 10], at: [0, 23.5, (depth + 10) / 2]});
    y = 52.2 - TONGUE;
    if (mods.wheels) {
      const tyre = find('', /^Tyre/), disk = find('', /^Disk/), cover = find('', /^Cover/);
      for (const side of [-1, 1]) {
        const x = side * (W / 2 + 14), turn = inner => s => basis([0, 1, 0], [0, 0, side], [side, 0, 0], [x + side * inner, AXLE.up - s.x / 2, AXLE.back - side * s.y / 2]);
        put(tyre, turn(0)); put(cover, turn(18));
        put(disk, s => basis([0, 1, 0], [0, 0, -side], [-side, 0, 0], [x + side * 20, AXLE.up - s.x / 2, AXLE.back + side * s.y / 2]));
      }
      out.push({rod: 8, from: [-W / 2 - 40, AXLE.up, AXLE.back], to: [W / 2 + 40, AXLE.up, AXLE.back]});
    }
    if (mods.feet) put(find('', /^\w+ Feet/), s => basis([-1, 0, 0], [0, 0, -1], [0, -1, 0], [s.x / 2, 0.5, depth - 4]));
    if (mods.casters) notes.add('casters');
  }
  const rows = [];
  layers.forEach((l, i) => {
    const g = `L${i + 1} ·`, bays = BAYS[l.layout], bottom = y, sustainer = l.type === 'Sustainers';
    const body = {1: 50.8, 2: 84.8, 4: 180.8}[l.height], h = sustainer ? body + 15.3 : {1: 52.1, 2: 100.1, 4: 196.1}[l.height];
    let left = -bays.reduce((a, b) => a + WIDTH[b], 0) / 2;
    const whole = !sustainer && bays.length > 1;  // two drawer bays share one body
    if (whole) put(find(g, /Module \dF$/), upright(0, bottom, 0), {size: [W, h, depth], at: [0, bottom + h / 2, depth / 2]});
    bays.forEach((b, c) => {
      const w = WIDTH[b], x = left + w / 2; left += w;
      if (sustainer) {
        put(find(g, new RegExp(`^${b}\\d .*Module\\b(?!.*(Part|Split))`)), upright(x, bottom, 0), {size: [w, body, depth], at: [x, bottom + body / 2, depth / 2]});
        put(find(g, new RegExp(`^${b}${l.height}F Facade|^${b} Facade`)), upright(x, bottom + 2.4, depth));
        whole2(g, `^${b}\\d\\s+Roof`, z => s => upright(x, bottom + body - (s.y - TONGUE - 15.3), z)(s), {size: [w, 15.3, depth + 10], at: [x, bottom + body + 7.6, depth / 2 + 5]});
        // the label plate on the floor of its slot: 1U from the top edge, beside the lock (S, M) or between the locks, 2U and 4U from the left edge
        put(find(g, /^Label/), l.height === 1 ? upright(x - ({S: 53.3, M: 75.6}[b] || 0), bottom + body - 22.5, depth + 7.9) : upright(x - w / 2 + 26.1, bottom + body - 56.3, depth + 7.9));
        // the smooth side out, the hook up in the notch of the lid (flush with it), the foot on the floor of the facade's pocket
        const lock = find(g, /^LOCK OUTER/), n = ['L', 'XL'].includes(b) ? 2 : 1;
        for (let k = 0; k < n; k++) put(lock, s => basis([0, 1, 0], [0, 0, 1], [1, 0, 0], [x + (n > 1 ? (k ? 1 : -1) * (w / 2 - 82.4) : 0) - s.z / 2, bottom + h - s.x, depth - 2.2]));
        return;
      }
      if (!whole) put(find(g, /Module \dF$/), upright(x, bottom, 0), {size: [w, h, depth], at: [x, bottom + h / 2, depth / 2]});
      let top = bottom + 2.5 + {1: 47, 2: 95, 4: 191}[l.height];  // facades[c] counts from the top
      l.facades[c].forEach(u => {
        const fh = {1: 47, 2: 95, 4: 191}[u], fy = top - fh, ky = fy + 23.5; top -= u * 48;
        put(find(g, b === 'XL' ? /^XL Facade/ : new RegExp(`^${b}${u}F \\(`)), upright(x, fy, depth), {size: [w, fh, 10], at: [x, fy + fh / 2, depth + 5]});
        const key = find(g, /^Key \(/), hidden = find(g, /^Hidden Key \(/), cap = find(g, /^Key Cap/), label = find(g, /^Label/);
        put(key || hidden, s => basis([-1, 0, 0], [0, -1, 0], [0, 0, 1], [x + s.x / 2, ky + s.y / 2, depth - (key ? 8 : s.z - 9)]));
        if (key) put(cap, s => basis([1, 0, 0], [0, -1, 0], [0, 0, -1], [x - s.x / 2, ky + s.y / 2, depth + 26]));
        if (l.labels) put(label, s => basis([-1, 0, 0], [0, -1, 0], [0, 0, 1], [x - w / 2 + 2 + s.x, ky + s.y / 2, depth + 7.4]));
      });
    });
    rows.push({y: bottom, h}); y += h;
  });
  if (roof.type && roof.type !== 'none') {
    const r = find('Roof', /Roof(?!.*(Part|Connector|Split))/) || find('', /(Grid|Table|Bowl|Mount|weight) Roof(?!.*(Part|Connector))/);
    const high = {grid: 14.7, table: 14.8, bowl: 21.8, undertable: 21.4, heavyweight: 88.3}[roof.type];
    if (r || roof.type !== 'heavyweight' || 'LXL'.includes(fam)) put(r, upright(0, y, 0), {size: [W, high, depth], at: [0, y + high / 2, depth / 2]});
    if (roof.type === 'grid' && roof.topHandle) put(find('', /^Top Handle/), s => basis([0, -1, 0], [0, 0, 1], [-1, 0, 0], [s.z / 2, y + s.x, depth / 2 - s.y / 2]));
    y += high;
  }
  const backbone = mods.backbone && mods.backbone !== 'none';
  if (backbone) {
    rows.forEach((r, i) => {
      const u = Math.min(layers[i].height, 2), n = layers[i].height === 4 ? 2 : 1, board = find('Mods', new RegExp(`^(${fam}${u}F|${u}F|Universal.*${u}F).*Backbone|^${fam}${u}F Backbone`)) || find('', new RegExp(`${u}F.*Backbone`));
      for (let k = 0; k < n; k++) for (const x of mods.backbone === 'wide' ? [0] : [-W / 2, W / 2])
        put(board, s => basis([-1, 0, 0], [0, 1, 0], [0, 0, -1], [(x && mods.backbone !== 'wide' ? x - Math.sign(x) * s.x / 2 : 0) + s.x / 2, r.y + (k + .5) * r.h / n - s.y / 2, 0]));
    });
    if (mods.pullout) {
      const x = W / 2 - 41, z = -BACK + 12, top = y + 220;
      for (const s of [-1, 1]) out.push({rod: 8, from: [s * x, rows[0].y + 10, z], to: [s * x, top, z]});
      out.push({box: {size: [2 * x + 46, 36, 34], at: [0, top, z]}, role: 'knob'});
      notes.add('pull-out handle');
    }
  }
  for (const [k, t] of [['stationary', 'stationary handle'], ['connectors', 'module connectors'], ['wallmount', 'wall mounts']]) if (mods[k]) notes.add(t);
  if (mods.pegboard && mods.pegboard !== 'none') notes.add('pegboards');
  return {items: out, height: y, top: backbone && mods.pullout ? y + 265 : y + 25, width: W, depth: depth + 10, low: mods.base && (mods.wheels || mods.feet) ? -WHEEL_R + AXLE.up : 0, simplified: [...notes]};
}

/* ---- the view */
let V = null, drawing = 0;
function view(canvas) {
  if (V) return V;
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 10, 20000), controls = new OrbitControls(camera, canvas);
  scene.background = new THREE.Color('#e9eaec');
  scene.add(new THREE.HemisphereLight('#ffffff', '#9a9da3', 1.5));
  const sun = new THREE.DirectionalLight('#ffffff', 2.2), fill = new THREE.DirectionalLight('#ffffff', .6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 5;
  fill.position.set(-900, 300, 600);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({opacity: .16}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(sun, sun.target, fill, floor);
  V = {renderer, scene, camera, controls, sun, floor, stack: null, size: '', raf: 0};
  V.redraw = () => { if (!V.raf) V.raf = requestAnimationFrame(() => {
    V.raf = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const p = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(w * p) || canvas.height !== Math.floor(h * p)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
  }); };
  controls.enableDamping = false; controls.addEventListener('change', V.redraw);
  new ResizeObserver(V.redraw).observe(canvas);
  return V;
}

/* Looks at the whole stack from the front right ('front'), the back left ('back') or straight on ('flat'). */
export function look(from = 'front') {
  if (!V || !V.box) return;
  const {box, camera, controls} = V, c = box.getCenter(new THREE.Vector3()), r = box.getBoundingSphere(new THREE.Sphere()).radius;
  const d = new THREE.Vector3(...{front: [.62, .42, 1], back: [-.62, .42, -1], flat: [0, 0, 1]}[from]).normalize();
  camera.position.copy(c).addScaledVector(d, r / Math.sin(camera.fov * Math.PI / 360) * Math.max(1, 1 / camera.aspect) * .92);
  controls.target.copy(c); controls.update(); V.redraw();
}

/* Draws the stack; parts appear as they arrive. progress(done, all, failed). Returns what is simplified or left out. */
export async function draw(canvas, stack, parts, colour, progress = () => {}) {
  const me = ++drawing, v = view(canvas), plan = layout(stack, parts), group = new THREE.Group(), materials = {};
  const material = role => materials[role] ||= new THREE.MeshStandardMaterial({color: colour(role), roughness: .62, metalness: .02, side: THREE.DoubleSide});
  const metal = new THREE.MeshStandardMaterial({color: '#c4c8cc', roughness: .35, metalness: .6});
  const add = (geo, mat, matrix) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; if (matrix) { m.matrixAutoUpdate = false; m.matrix.copy(matrix); } group.add(m); return m; };
  for (const i of plan.items) {
    if (i.box) add(new THREE.BoxGeometry(...i.box.size), material(i.role)).position.set(...i.box.at);
    if (i.rod) { const a = new THREE.Vector3(...i.from), b = new THREE.Vector3(...i.to), m = add(new THREE.CylinderGeometry(i.rod, i.rod, a.distanceTo(b), 32), metal); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); }
  }
  const files = [...new Set(plan.items.filter(i => i.file).map(i => i.file))];
  let done = 0, failed = 0;
  progress(0, files.length, 0);
  const show = () => {
    if (v.stack) v.scene.remove(v.stack);
    v.stack = group; v.scene.add(group);
    v.box = new THREE.Box3(new THREE.Vector3(-plan.width / 2 - (plan.low ? 56 : 0), plan.low, 0), new THREE.Vector3(plan.width / 2 + (plan.low ? 56 : 0), plan.top, plan.depth));
    v.floor.position.y = plan.low - .5;
    const c = v.box.getCenter(new THREE.Vector3()), r = v.box.getBoundingSphere(new THREE.Sphere()).radius, cam = v.sun.shadow.camera;
    v.sun.position.copy(c).add(new THREE.Vector3(r * 1.1, r * 2.2, r * 1.5)); v.sun.target.position.copy(c);
    Object.assign(cam, {left: -r * 1.3, right: r * 1.3, top: r * 1.3, bottom: -r * 1.3, near: 1, far: r * 6}); cam.updateProjectionMatrix();
    const size = [plan.width, plan.height, plan.depth, plan.low, plan.top].join();
    if (size !== v.size) { v.size = size; look(); }  // a colour change keeps the person's view
    v.redraw();
  };
  await Promise.all(files.map(async f => {
    try {
      const g = await geometry(f);
      if (me !== drawing) return;
      for (const i of plan.items) if (i.file === f) add(g, material(i.role), i.matrix(g.boundingBox.max));
    } catch { failed++; }
    if (me !== drawing) return;
    progress(++done, files.length, failed);
    if (v.stack === group || !v.stack) show();
  }));
  if (me === drawing) show();
  return plan;
}
