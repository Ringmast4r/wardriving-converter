// The README's moving picture: the Ringmast4r top hat turns in the middle, and wardriving files go past behind it.
// They come in from the left as a tumbling mix of five kinds (.kml, .netxml, .kmz, WiGLE's .csv, .txt), each in its own colour
// and size. Behind the hat each one changes, and they leave on the right as one tidy row of identical CSV sheets.
// Over the hat three arcs pulse like the Wi-Fi sign. The hat is the one from the Ringmast4r profile page (same proportions,
// measured from the brand photo of the hat). The sheets are modelled here, in code; what is written on them is drawn here too.
//
// Everything repeats after exactly one loop, so the last frame meets the first: the hat turns once, and every sheet moves on to
// the place of the fifth one ahead, which is a sheet of its own kind.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = hat and sheets; 'mirror' = the same, upside down under the floor; 'fx' = rings on
// the floor, the arcs and sparks (hidden where something solid is in front of them).
// hero.html?hat=1 draws the hat alone, for the strip at the foot of the README.

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630), HAT_ONLY = q.get('hat') === '1';
const TAU = Math.PI * 2, ACCENT = 0x80246C, LIT = 0xe657c9;   // 80246C is this repository's colour; LIT is the same hue with the light on
const FLOOR = -1.22;
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 2.25, 9.3);
camera.lookAt(0, -0.42, 0);
camera.updateMatrixWorld();
const world = new THREE.Group(); scene.add(world);            // everything solid; mirrored for the reflection

// ---------- light: a dark room, a warm box above, magenta strips left and right, a cold light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.016, 0.011, 0.016), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.86], 2.0);
  card(3, 6, -8, 2, 7, [1, 0.95, 0.98], 1.9);
  card(1.4, 12, 9, 1, 2, [1, 0.22, 0.78], 4.5);
  card(1.4, 12, -9, 1, -2, [0.85, 0.16, 0.68], 3.6);
  card(4, 8, 3, 3, -10, [0.95, 0.80, 1], 2.0);
  card(20, 6, 0, -9, 0, [0.09, 0.015, 0.07], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimB = new THREE.DirectionalLight(0xe04fc4, 1.8); rimB.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xf3e2ff, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimB, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.66, HAT_Y = -0.58;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const spin = new THREE.Group(); world.add(spin);
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- the sheets: what is written on them ----------
// Five kinds come in. Each has its own colour, its own size and its own way of setting lines, so the left side reads as a mix.
const KINDS = [
  { ext: '.kml', by: 'KML', ink: '#f2c36b', w: 0.50, h: 0.62, lines: 'tags' },
  { ext: '.netxml', by: 'Kismet', ink: '#5fd0ff', w: 0.56, h: 0.70, lines: 'tags' },
  { ext: '.kmz', by: 'KML, zipped', ink: '#ff8f5a', w: 0.44, h: 0.56, lines: 'zip' },
  { ext: '.csv', by: 'WiGLE', ink: '#7be08f', w: 0.60, h: 0.50, lines: 'rows' },
  { ext: '.txt', by: 'a list', ink: '#cfc4e6', w: 0.42, h: 0.60, lines: 'ragged' },
];
const OUT = { w: 0.50, h: 0.64 };
function page(w, h, draw) {
  const c = document.createElement('canvas'), px = 640; c.width = Math.round(px * w / Math.max(w, h)); c.height = Math.round(px * h / Math.max(w, h));
  draw(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const bar = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function rawPage(kind) {
  return page(kind.w, kind.h, (g, w, h) => {
    const rnd = mulberry32(11 + kind.ext.length * 7 + kind.w * 100), u = w / 100;
    g.fillStyle = '#0c0910'; g.fillRect(0, 0, w, h);
    g.strokeStyle = kind.ink; g.lineWidth = 2.6 * u; g.strokeRect(1.3 * u, 1.3 * u, w - 2.6 * u, h - 2.6 * u);
    g.fillStyle = kind.ink; g.textBaseline = 'alphabetic';
    g.font = `500 ${kind.ext.length > 5 ? 19 * u : 25 * u}px "DM Mono"`; g.fillText(kind.ext, 8 * u, 27 * u);
    g.globalAlpha = 0.72; g.font = `400 ${8.6 * u}px "DM Mono"`; g.fillText(kind.by, 8.6 * u, 39 * u); g.globalAlpha = 1;
    const top = 49 * u, step = 9.4 * u, n = Math.floor((h - top - 6 * u) / step);
    for (let i = 0; i < n; i++) {
      const y = top + i * step;
      g.globalAlpha = 0.34 + 0.5 * rnd();
      if (kind.lines === 'tags') { const d = [0, 1, 2, 2, 2, 1, 0][i % 7] * 7 * u; bar(g, 8 * u + d, y, (26 + 44 * rnd()) * u - d * 0.5, 3.6 * u, 1.8 * u); }
      else if (kind.lines === 'rows') { let x = 8 * u; while (x < w - 16 * u) { const l = (5 + 13 * rnd()) * u; bar(g, x, y, Math.min(l, w - 9 * u - x), 3.6 * u, 1.8 * u); x += l + 2.6 * u; } }
      else if (kind.lines === 'zip') { bar(g, 8 * u, y, (20 + 30 * rnd()) * u, 3.6 * u, 1.8 * u); g.globalAlpha = 0.9; bar(g, w - 17 * u + (i % 2) * 4 * u, y - 1 * u, 5 * u, 5.4 * u, 1 * u); }
      else bar(g, 8 * u + 16 * u * (rnd() < 0.3), y, (18 + 58 * rnd()) * u, 3.6 * u, 1.8 * u);
    }
    g.globalAlpha = 1;
  });
}
const outPage = page(OUT.w, OUT.h, (g, w, h) => {              // the one kind that leaves: a table, ten columns wide
  const u = w / 100;
  g.fillStyle = '#fbf3f9'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#80246C'; g.fillRect(0, 0, w, 34 * u);
  g.fillStyle = '#ffffff'; g.font = `500 ${23 * u}px "DM Mono"`; g.textBaseline = 'alphabetic'; g.fillText('.csv', 8 * u, 25 * u);
  g.fillStyle = '#b07aa4';
  for (let k = 0; k < 10; k++) bar(g, (7 + k * 8.75) * u, 40 * u, 6.6 * u, 4.6 * u, 1.2 * u);
  for (let i = 0; i * 8.6 * u + 51 * u < h - 6 * u; i++) for (let k = 0; k < 10; k++) {
    g.fillStyle = k < 2 ? '#2a0b24' : '#6d4a66'; bar(g, (7 + k * 8.75) * u, (51 + i * 8.6) * u, 6.6 * u, 3.8 * u, 1.2 * u);
  }
});

// ---------- the sheets: where they go ----------
// One path: in from far left, behind the hat, out to the right and towards us. Both ends are outside the picture.
const N = 25, K = KINDS.length;
const path = new THREE.CatmullRomCurve3([V(-9.4, 0.62, -6.6), V(-7.0, 0.52, -5.2), V(-4.9, 0.36, -3.9), V(-3.1, 0.14, -2.75), V(-1.6, -0.12, -1.95), V(0, -0.27, -1.62),
  V(1.6, -0.27, -1.75), V(3.1, -0.27, -1.45), V(4.5, -0.27, -0.55), V(5.7, -0.27, 0.75), V(6.9, -0.27, 2.3)], false, 'centripetal');
path.arcLengthDivisions = 800;
let U_HAT = 0.5;                                              // how far along the path the hat is
for (let i = 0, best = 9; i <= 2000; i++) { const x = Math.abs(path.getPointAt(i / 2000).x); if (x < best) { best = x; U_HAT = i / 2000; } }
const sheets = [];
function buildSheets() {
  const edge = M({ color: 0x1b1320, metalness: 0.6, roughness: 0.4 });
  const face = (tex, k) => new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k, roughness: 0.42, metalness: 0.05 });
  const raws = KINDS.map(kind => { const f = face(rawPage(kind), 1.0); return [edge, edge, edge, edge, f, f]; });
  const outFace = face(outPage, 0.58), outs = [edge, edge, edge, edge, outFace, outFace];
  const rawBox = KINDS.map(kind => new THREE.BoxGeometry(kind.w, kind.h, 0.016)), outBox = new THREE.BoxGeometry(OUT.w, OUT.h, 0.016);
  for (let j = 0; j < N; j++) {
    const raw = new THREE.Mesh(rawBox[j % K], raws[j % K]), out = new THREE.Mesh(outBox, outs);
    world.add(raw, out); sheets.push({ raw, out, kind: j % K });
  }
}
const ease = t => t * t * (3 - 2 * t), clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t));
function setSheets(p) {
  const side = V(), at = V();
  for (let j = 0; j < N; j++) {
    const s = sheets[j], u = ((j + K * p) % N) / N, k = s.kind;
    path.getPointAt(u, at);
    const before = u < U_HAT;
    s.raw.visible = before; s.out.visible = !before;
    if (before) {                                             // tumbling, less and less as the hat comes near
      const a = ease(clamp((U_HAT - u) / 0.16)), tan = path.getTangentAt(u);
      side.set(-tan.z, 0, tan.x).normalize();
      at.addScaledVector(side, a * 0.36 * Math.sin(TAU * (u * 6.1 + k * 0.47)));
      at.y += a * 0.30 * Math.sin(TAU * (u * 7.3 + k * 0.23));
      s.raw.position.copy(at);
      s.raw.rotation.set(a * 0.42 * Math.sin(TAU * (u * 8 + k * 0.37)), 0.22 + a * 0.85 * Math.sin(TAU * (u * 5 + k * 0.61)), a * 0.50 * Math.sin(TAU * (u * 9 + k * 0.2)));
    } else {                                                  // upright, evenly spaced, all the same
      s.out.position.copy(at);
      s.out.rotation.set(0, -0.30, 0);
    }
  }
}

// ---------- fx: rings on the floor, the Wi-Fi arcs over the hat, sparks rising ----------
const fx = new THREE.Group(); scene.add(fx);
const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(2.96, 3.005, ringMat(LIT, 0.85), 0.002); flat(3.12, 3.133, ringMat(0xffffff, 0.22), 0.002);
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.986, 1, ringMat(LIT, 0), 0.003), off }));
const ARC_Y = HAT_Y + CH * HAT_SCALE + 0.10;                  // just over the lid
const arcs = [0.30, 0.52, 0.74].map((r, i) => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.017, 8, 72, Math.PI * 0.5), ringMat(i === 2 ? 0xffffff : LIT, 0));
  m.rotation.z = Math.PI * 0.25; m.position.set(0, ARC_Y, 0); fx.add(m); return m;
});
const dot = new THREE.Mesh(new THREE.SphereGeometry(0.040, 20, 12), ringMat(0xffffff, 0.95)); dot.position.set(0, ARC_Y + 0.02, 0); fx.add(dot);
function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.30, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.20)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const SPARKS = 300, hot = new THREE.Color(0xffeefb), mid = new THREE.Color(LIT), cold = new THREE.Color(0x3c1034), tint = new THREE.Color();
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 4), 4));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.16, map: sprite(), transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));   // three.js counts point sizes as if the lens were 90 degrees wide
sparks.frustumCulled = false; fx.add(sparks);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                      // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 1.2 + 2.3 * s[2];
    v.set(Math.sin(a) * r + 0.10 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + t * (0.7 + 1.9 * s[3]), Math.cos(a) * r * 0.8);
    const age = 0.2 + 0.8 * t, alpha = 0.85 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  spin.position.set(0, HAT_Y + 0.022 * Math.sin(p * TAU * 2), 0);
  spin.rotation.set(0, TAU * p - 0.62 * Math.sin(TAU * p), 0);      // one turn, slow while face-on
  if (!HAT_ONLY) setSheets(p);
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(1.9 + t * 1.6); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.7 * Math.min(1, t * 8); }
  arcs.forEach((m, i) => { const t = (p * K - i * 0.17 + 1) % 1; m.material.opacity = 0.16 + 0.84 * Math.pow(1 - t, 2.2); });   // one pulse for every sheet that goes by
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false;
    world.scale.y = upside ? -1 : 1; world.position.y = upside ? 2 * FLOOR : 0; world.updateMatrixWorld(true);
    renderer.render(scene, camera);
    world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true);
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try {
  await document.fonts.load('500 40px "DM Mono"'); await document.fonts.load('400 20px "DM Mono"');
  buildHat(); if (!HAT_ONLY) buildSheets(); setPhase(0); document.body.dataset.ready = '1';
} catch (e) { document.body.dataset.error = String(e && e.stack || e); }
