// Draws the Gamepad help picture once, as solid shaded parts seen from the front and above, and writes it into
// gamepad.js between the drawing markers. Run: node docs/mockups/player/tools/gamepad.mjs
// The finish follows the anatomy skill (github.com/wheresryan22/anatomy, MIT): solids painted back to front, shading
// by facing with a lighter top, bevels, a shell seam, knurled stick rims, one lit part, and leaders that end on dots.
// Our own generic pad: no brand's shape or marks, and buttons are shown by place, never by letter.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const W = 520, H = 356;
const E = 52 * Math.PI / 180, SE = Math.sin(E), CE = Math.cos(E); // camera: in front, 52 degrees above
const VIEW = [0, CE, SE]; // towards the viewer
const LIGHT = unit([-0.5, 0.42, 0.76]); // from above, left and in front
let S = 1, OX = 0, OY = 0;

function unit(v) { const l = Math.hypot(...v); return v.map((c) => c / l); }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const proj = ([x, y, z]) => [OX + x * S, OY + (y * SE - z * CE) * S];
const nearness = ([, y, z]) => y * CE + z * SE;
const f = (n) => (Math.round(n * 10) / 10).toString();
function pathOf(pts, close = true) { // relative steps on a 0.1 grid keep the drawing small
  let d = '', px = 0, py = 0;
  pts.forEach((p, i) => {
    const [x, y] = proj(p).map((v) => Math.round(v * 10));
    if (i && x === px && y === py) return;
    d += i ? (d.endsWith('l') ? '' : '') + ' ' + num(x - px) + ' ' + num(y - py) : 'M' + num(x) + ' ' + num(y) + 'l';
    px = x; py = y;
  });
  return d.replace('l ', 'l') .replace(/ -/g, '-') + (close ? 'z' : '');
}
const num = (v) => (v / 10).toString().replace(/^(-?)0\./, '$1.');

// Colours: Wada's greens (#111314, #112f2c, #004f46, #b4cdc2) and Pale King's Blue (#a7d4e4) mixed for shading.
const RAMPS = {
  shell: [[0, '#0a1a19'], [0.3, '#0c2826'], [0.55, '#0e3833'], [0.8, '#15493f'], [1, '#2f6a5d']],
  rubber: [[0, '#08110f'], [0.35, '#0b1f1c'], [0.65, '#10302b'], [0.88, '#1b4a41'], [1, '#3a7062']],
  key: [[0, '#0b1d1b'], [0.35, '#0f2f2b'], [0.6, '#154239'], [0.85, '#21594d'], [1, '#4b8676']],
  lit: [[0, '#2f5d68'], [0.4, '#5d93a3'], [0.8, '#8fc3d4'], [1, '#a7d4e4']],
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function ramp(name, t) {
  const r = RAMPS[name]; t = Math.min(1, Math.max(0, t));
  for (let i = 1; i < r.length; i++) if (t <= r[i][0]) {
    const [t0, c0] = r[i - 1], [t1, c1] = r[i], k = (t - t0) / (t1 - t0);
    const a = hex(c0), b = hex(c1);
    return '#' + a.map((v, j) => Math.round(v + (b[j] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  return r[r.length - 1][1];
}
const toneOf = (n) => 0.5 + 0.62 * dot(n, LIGHT) - 0.18 * (1 - Math.abs(n[2]));

// Plans (top view): x right, y towards the player, as closed point lists.
function bez(p0, c1, c2, p1, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]);
  }
  return out;
}
const circle = (cx, cy, r, n = 48) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)]);
function superellipse(cx, cy, a, b, p = 4, n = 64) {
  return Array.from({ length: n }, (_, i) => {
    const t = 2 * Math.PI * i / n, c = Math.cos(t), s = Math.sin(t);
    return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / p), cy + b * Math.sign(s) * Math.abs(s) ** (2 / p)];
  });
}
function rounded(poly, r, n = 5) { // round every corner of a polygon
  const out = [];
  poly.forEach((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), dc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const p0 = [p[0] + (a[0] - p[0]) * r / da, p[1] + (a[1] - p[1]) * r / da], p1 = [p[0] + (c[0] - p[0]) * r / dc, p[1] + (c[1] - p[1]) * r / dc];
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * p[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * p[1] + t * t * p1[1]]); }
  });
  return out;
}
const area = (pl) => pl.reduce((s, p, i) => { const q = pl[(i + 1) % pl.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
function normals(pl) { // outward unit normals in the plan
  const sgn = area(pl) > 0 ? 1 : -1;
  return pl.map((_, i) => {
    const a = pl[(i + pl.length - 1) % pl.length], c = pl[(i + 1) % pl.length];
    const tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty);
    return [sgn * ty / l, -sgn * tx / l];
  });
}
const inset = (pl, d) => { const ns = normals(pl); return pl.map((p, i) => [p[0] - ns[i][0] * d, p[1] - ns[i][1] * d]); };

// The shell's plan: back edge, shoulders, sides, grips and the bridge between them (left half, mirrored).
const HALF = [
  [[0, -56], [-26, -56], [-48, -61], [-72, -61]],
  [[-72, -61], [-100, -61], [-124, -56], [-136, -36]],
  [[-136, -36], [-148, -16], [-152, 14], [-154, 40]],
  [[-154, 40], [-156, 74], [-150, 106], [-130, 118]],
  [[-130, 118], [-114, 127], [-96, 121], [-90, 106]],
  [[-90, 106], [-84, 90], [-78, 76], [-60, 68]],
  [[-60, 68], [-42, 61], [-20, 60], [0, 60]],
];
const left = HALF.flatMap(([a, b, c, d], i) => bez(a, b, c, d, [10, 12, 12, 14, 10, 12, 10][i]));
const SHELL = [...left, [0, 60], ...left.slice(1).reverse().map(([x, y]) => [-x, y])];

// A solid: a plan swept through a profile of [inset, z] steps, bottom to top. Its last step is its top face.
// Returns the paint items (each with nearness) so a part's faces sort among themselves.
function solid(plan, profile, opts = {}) {
  const { tone = 'shell', top = null, lift = 0, edge = 'e2' } = opts;
  const rings = profile.map(([d, z]) => inset(plan, d).map(([x, y]) => [x, y, z]));
  const ns = normals(plan), N = plan.length, faces = [];
  for (let k = 0; k + 1 < rings.length; k++) {
    const [d0, z0] = profile[k], [d1, z1] = profile[k + 1];
    const [a, b] = (() => { const l = Math.hypot(z1 - z0, d1 - d0); return [(z1 - z0) / l, (d1 - d0) / l]; })();
    let run = null;
    const flush = () => { if (run) { faces.push(run); run = null; } };
    for (let i = 0; i <= N; i++) {
      const i0 = i % N, i1 = (i + 1) % N;
      const n2 = unit([ns[i0][0] + ns[i1][0], ns[i0][1] + ns[i1][1], 0]);
      const n = unit([n2[0] * a, n2[1] * a, b]);
      const vis = i < N && dot(n, VIEW) > 0.005;
      const t = Math.round((toneOf(n) + lift) * 24) / 24;
      if (!vis) { flush(); continue; }
      if (run && run.t === t) { run.lo.push(rings[k][i1]); run.hi.push(rings[k + 1][i1]); continue; }
      if (run) { run.lo.push(rings[k][i0]); run.hi.push(rings[k + 1][i0]); }
      flush();
      run = { t, lo: [rings[k][i0], rings[k][i1]], hi: [rings[k + 1][i0], rings[k + 1][i1]] };
    }
    flush();
  }
  const items = faces.map((r) => {
    const pts = [...r.lo, ...r.hi.reverse()];
    const c = pts.reduce((s, p) => s + nearness(p), 0) / pts.length;
    const col = ramp(tone, r.t);
    return { near: c, d: pathOf(pts), fill: col };
  });
  items.sort((p, q) => p.near - q.near);
  const topRing = rings[rings.length - 1];
  const topFill = top ?? ramp(tone, toneOf([0, 0, 1]) + lift);
  return {
    rings,
    svg: `<g filter="url(#gp-${edge})">` + items.map((i) => `<path fill="${i.fill}" stroke="${i.fill}" d="${i.d}"/>`).join('') +
      `<path fill="${topFill}" stroke="${topFill.startsWith('url') ? 'none' : topFill}" d="${pathOf(topRing)}"/></g>`,
  };
}
// A line along a ring of a solid, drawn only where its face is seen: it ends on the silhouette.
function seam(plan, d, z, cls, profileNormal = [1, 0]) {
  const ring = inset(plan, d), ns = normals(plan), out = [];
  let cur = [];
  ring.forEach((p, i) => {
    const n = unit([ns[i][0] * profileNormal[0], ns[i][1] * profileNormal[0], profileNormal[1]]);
    if (dot(n, VIEW) > 0.04) cur.push([p[0], p[1], z]); else if (cur.length) { out.push(cur); cur = []; }
  });
  if (cur.length) { if (out.length && dot(unit([ns[0][0], ns[0][1], 0]), VIEW) > 0.04) out[0] = [...cur, ...out[0]]; else out.push(cur); }
  return out.filter((c) => c.length > 1).map((c) => `<path class="${cls}" d="${pathOf(c, false)}"/>`).join('');
}
const ellipse = (cx, cy, r, z, n = 36) => circle(cx, cy, r, n).map(([x, y]) => [x, y, z]);

// ---- The parts ----
const TOP = 26; // the shell's top face
const P = {
  lstick: [-92, -14], rstick: [46, 26], dpad: [-46, 26], face: [92, -14], help: [0, -32], pills: [[-27, -20], [27, -20]],
};
const FB = 17; // face buttons: distance from the diamond's centre

function build() {
  const back = [], body = [], front = [];
  // soft halo on the felt under the pad
  const halo = inset(SHELL, -6).map(([x, y]) => [x, y + 10, 0]);
  back.push(`<path class="gp-halo" d="${pathOf(halo)}"/>`);

  // Triggers: tall rounded blades behind the bumpers.
  for (const sx of [-1, 1]) {
    const pl = superellipse(sx * 106, -87, 23, 9, 3.2, 56);
    const t = solid(pl, [[0, 12], [0, 33], [1.2, 37.5], [3, 40], [5.4, 41.2], [8, 41.6]], { tone: 'shell', lift: -0.02 });
    let ribs = '';
    for (const z of [25, 29]) ribs += seam(pl, 0, z, 'gp-l3');
    back.push(`<g data-part="trigger-${sx < 0 ? 'l' : 'r'}">${t.svg}${ribs}</g>`);
  }
  // Bumpers: curved bars hugging the shoulders.
  // Each is a bar round a line 6.5 outside the shell.
  const shN = normals(SHELL), idx = SHELL.map((_, i) => i).filter((i) => SHELL[i][0] < -76 && SHELL[i][1] < -45);
  const mid = idx.map((i) => [SHELL[i][0] + shN[i][0] * 6.5, SHELL[i][1] + shN[i][1] * 6.5]), nm = idx.map((i) => shN[i]);
  // the bar's half width eases to nothing at both ends, so its ends are round
  const bw = 5.2, wOf = (i) => bw * Math.sin(Math.PI * (0.02 + 0.96 * i / (mid.length - 1))) ** 0.3;
  const side = (k) => mid.map((c, i) => [c[0] + nm[i][0] * wOf(i) * k, c[1] + nm[i][1] * wOf(i) * k]);
  const capPl = [...side(1), ...side(-1).reverse()];
  for (const sx of [-1, 1]) {
    let pl = capPl;
    if (sx > 0) pl = pl.map(([x, y]) => [-x, y]).reverse();
    const b = solid(pl, [[0, 21], [0, 30], [0.9, 32.2], [2.2, 33.2], [3.6, 33.5]], { tone: 'shell', lift: 0.03 });
    back.push(`<g data-part="bumper-${sx < 0 ? 'l' : 'r'}">${b.svg}${seam(pl, 0, 30, 'gp-l3')}</g>`);
  }
  // The shell: rounded underside, a straight side, a rounded top edge.
  const prof = [[9, 0], [4.2, 2.5], [1.3, 5.8], [0, 10.5], [0, 16], [0.4, 19.8], [1.4, 23], [2.9, 25.1], [4.8, 26]];
  const shell = solid(SHELL, prof, { tone: 'shell', top: 'url(#gp-top)' });
  body.push(shell.svg);
  body.push(seam(SHELL, 0, 13, 'gp-l2')); // where the two shell halves meet
  body.push(`<path class="gp-l3" d="${pathOf(inset(SHELL, 4.8).map(([x, y]) => [x, y, TOP]))}"/>`); // top crease
  body.push(`<path class="gp-l3" d="${pathOf(inset(SHELL, 11).map(([x, y]) => [x, y, TOP]))}"/>`); // faceplate groove
  // Grip texture: fine dots on the grips that fade out towards the face.
  const topPlan = inset(SHELL, 16);
  const inside = (x, y) => { let c = false; for (let i = 0, j = topPlan.length - 1; i < topPlan.length; j = i++) { const [xi, yi] = topPlan[i], [xj, yj] = topPlan[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  let dots = '';
  for (let y = 60; y < 126; y += 4.6) for (let x = -150; x <= 150; x += 4.6) {
    const xx = x + ((Math.round((y - 60) / 4.6) % 2) ? 2.3 : 0);
    if (!inside(xx, y)) continue;
    const a = Math.min(1, (y - 60) / 34, Math.max(0, (Math.abs(xx) - 86) / 26));
    if (a < 0.08) continue;
    const [px, py] = proj([xx, y, TOP]);
    dots += `<circle cx="${f(px)}" cy="${f(py)}" r=".75" opacity="${(a * 0.55).toFixed(2)}"/>`;
  }
  body.push(`<g class="gp-dots">${dots}</g>`);

  // Recesses in the faceplate (a dark well with its far wall lit).
  const well = ([cx, cy], r, depth) => {
    const rim = ellipse(cx, cy, r, TOP), floor = ellipse(cx, cy, r, TOP - depth);
    return `<path fill="url(#gp-well)" d="${pathOf(rim)}"/><path class="gp-l2" d="${pathOf(rim)}"/>` +
      `<path class="gp-l3" d="${pathOf(floor.slice(30, 43), false)}"/>`;
  };
  // Sticks: a stem, a cap with a knurled rim and a dished top.
  const stick = ([cx, cy]) => {
    let s = well([cx, cy], 25, 7);
    s += solid(circle(cx, cy, 8, 20), [[0, TOP - 4], [0, TOP + 6]], { tone: 'rubber', edge: 'e3' }).svg;
    const cap = solid(circle(cx, cy, 19.5, 44), [[0.6, TOP + 5], [0, TOP + 6.4], [0, TOP + 12.4], [0.8, TOP + 14], [2.2, TOP + 14.8]], { tone: 'rubber' });
    s += cap.svg;
    // knurl: short ribs on the seen half of the rim, faded towards the sides
    for (let i = 0; i < 72; i++) {
      const a = 2 * Math.PI * i / 72, n = [Math.cos(a), Math.sin(a), 0], v = dot(n, VIEW);
      if (v < 0.12) continue;
      const p0 = [cx + 19.5 * n[0], cy + 19.5 * n[1], TOP + 6.6], p1 = [p0[0], p0[1], TOP + 12.2];
      s += `<path class="gp-knurl" opacity="${Math.min(1, v * 1.4).toFixed(2)}" d="${pathOf([p0, p1], false)}"/>`;
    }
    // dish: a concave top lit on its far side, then the rim over its near edge
    const dish = solid(circle(cx, cy, 15.5, 36), [[0, TOP + 14.8], [3, TOP + 13.4], [7, TOP + 12.2], [12, TOP + 11.6], [15.4, TOP + 11.5]], { tone: 'rubber', edge: 'e3' });
    s += dish.svg;
    const ringIn = ellipse(cx, cy, 15.5, TOP + 14.8, 36), ringOut = ellipse(cx, cy, 17.3, TOP + 14.8, 44);
    s += `<path fill="${ramp('rubber', 0.86)}" fill-rule="evenodd" d="${pathOf(ringOut)}${pathOf(ringIn)}"/>`;
    s += `<path class="gp-l2" d="${pathOf(ringIn)}"/>`;
    // grip bumps round the dish
    for (let i = 0; i < 24; i++) {
      const a = 2 * Math.PI * i / 24, [px, py] = proj([cx + 16.4 * Math.cos(a), cy + 16.4 * Math.sin(a), TOP + 14.8]);
      s += `<circle class="gp-bump" cx="${f(px)}" cy="${f(py)}" r=".7"/>`;
    }
    return s;
  };
  front.push(`<g data-part="lstick">${stick(P.lstick)}</g>`);
  front.push(`<g data-part="rstick">${stick(P.rstick)}</g>`);

  // D-pad: a raised cross in a shallow round recess, with a dimple and four small arrows.
  {
    const [cx, cy] = P.dpad, w = 7.6, l = 21;
    let s = well([cx, cy], 26.5, 3);
    const cross = rounded([[-w, -l], [w, -l], [w, -w], [l, -w], [l, w], [w, w], [w, l], [-w, l], [-w, w], [-l, w], [-l, -w], [-w, -w]].map(([x, y]) => [cx + x, cy + y]), 2.2, 4);
    s += solid(cross, [[0, TOP - 2], [0, TOP + 4], [1, TOP + 5.2], [1.6, TOP + 5.5]], { tone: 'key' }).svg;
    const dimple = ellipse(cx, cy, 5.5, TOP + 5.5, 40);
    s += `<path fill="url(#gp-dimple)" d="${pathOf(dimple)}"/><path class="gp-l3" d="${pathOf(dimple)}"/>`;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const tip = [cx + dx * 17.5, cy + dy * 17.5], base = [cx + dx * 12.5, cy + dy * 12.5], px = -dy, py = dx;
      s += `<path class="gp-arrow" d="${pathOf([[tip[0], tip[1], TOP + 5.5], [base[0] + px * 3.2, base[1] + py * 3.2, TOP + 5.5], [base[0] - px * 3.2, base[1] - py * 3.2, TOP + 5.5]])}"/>`;
    }
    front.push(`<g data-part="dpad">${s}</g>`);
  }
  // Face buttons: four domed keys in a diamond; the bottom one is pressed and lit.
  {
    const [cx, cy] = P.face, keys = [[0, -FB], [-FB, 0], [FB, 0], [0, FB]];
    let s = '';
    for (const [dx, dy] of keys.sort((a, b) => a[1] - b[1])) {
      const pressed = dy === FB, c = [cx + dx, cy + dy];
      s += well(c, 11.2, 4);
      const h = pressed ? 2.2 : 5;
      const k = solid(circle(c[0], c[1], 9, 24), [[0, TOP - 2], [0, TOP + h], [1.4, TOP + h + 1.6], [3.6, TOP + h + 2.6], [6.4, TOP + h + 3.1], [8.6, TOP + h + 3.2]], { tone: pressed ? 'lit' : 'key', edge: pressed ? 'lit' : 'e2' });
      s += `<g data-part="key${dx < 0 ? 'l' : dx > 0 ? 'r' : dy < 0 ? 't' : 'b'}">${k.svg}</g>`;
    }
    front.push(`<g data-part="face">${s}</g>`);
  }
  // Middle: two small pills and the round help button between them.
  {
    let s = '';
    for (const [x, y] of P.pills) {
      const pl = superellipse(x, y, 6.2, 3.4, 2.6, 20);
      s += solid(inset(pl, -1.6), [[0, TOP - 1], [0, TOP + 0.2]], { tone: 'shell', top: '#081614', edge: 'e3' }).svg;
      s += solid(pl, [[0, TOP - 1], [0, TOP + 1.8], [0.8, TOP + 2.4]], { tone: 'key' }).svg;
    }
    const [hx, hy] = P.help;
    s += solid(circle(hx, hy, 9.6, 24), [[0, TOP - 1], [0, TOP + 0.2]], { tone: 'shell', top: '#081614', edge: 'e3' }).svg;
    s += solid(circle(hx, hy, 7.6, 24), [[0, TOP - 1], [0, TOP + 2.6], [1, TOP + 3.6], [2.4, TOP + 4]], { tone: 'key' }).svg;
    s += `<path class="gp-l3" d="${pathOf(ellipse(hx, hy, 3.4, TOP + 4, 32))}"/>`;
    front.push(`<g data-part="middle">${s}</g>`);
  }

  const edgeF = (id, color, op, r) => `<filter id="gp-${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceGraphic" stdDeviation=".55"/><feComponentTransfer><feFuncA type="linear" slope="8"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="in" result="soft"/><feMorphology in="SourceAlpha" operator="dilate" radius="${r}"/><feColorMatrix values="0 0 0 0 ${color[0]} 0 0 0 0 ${color[1]} 0 0 0 0 ${color[2]} 0 0 0 ${op} 0"/><feMerge><feMergeNode/><feMergeNode in="soft"/></feMerge></filter>`;
  const defs = `<defs>${edgeF('e2', [.706, .804, .761], .52, 1.1)}${edgeF('e3', [.706, .804, .761], .32, 0.9)}${edgeF('lit', [.749, .89, 1], .85, 1.1)}<radialGradient id="gp-top" cx="${f(proj([-60, -40, TOP])[0])}" cy="${f(proj([-60, -40, TOP])[1])}" r="${f(260 * S)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#14473f"/><stop offset=".55" stop-color="#103d37"/><stop offset="1" stop-color="#0d3430"/></radialGradient>` +
    `<linearGradient id="gp-well" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16443c"/><stop offset=".28" stop-color="#0b201e"/><stop offset="1" stop-color="#071311"/></linearGradient>` +
    `<radialGradient id="gp-dimple" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#1d5148"/><stop offset=".6" stop-color="#123a33"/><stop offset="1" stop-color="#0c2a26"/></radialGradient></defs>`;
  return defs + back.join('') + body.join('') + front.join('');
}

// ---- Leaders: each job's lines and the dot on its part, and where its label sits ----
function jobs() {
  const top = (p, z) => proj([p[0], p[1], z]);
  const J = {};
  const line = (pts) => 'M' + pts.map(([x, y]) => f(x) + ' ' + f(y)).join('L');
  const dotAt = ([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="3.4"/>`;
  const add = (job, lines, dots, at) => { J[job] = { d: lines.map(line).join(''), dots: dots.map(dotAt).join(''), at }; };

  const ls = top(P.lstick, TOP + 13), rs = top(P.rstick, TOP + 13), dp = top([P.dpad[0], P.dpad[1] + 13], TOP + 5.5);
  const kb = top([P.face[0], P.face[1] + FB], TOP + 5.4), kr = top([P.face[0] + FB, P.face[1]], TOP + 8.2), kt = top([P.face[0], P.face[1] - FB], TOP + 8.2);
  const hb = top(P.help, TOP + 4);
  const bl = proj([-83, -67.5, 33.5]), br = proj([83, -67.5, 33.5]);
  const tl = proj([-129, -85, 31]), tr = proj([129, -85, 31]);
  const Y1 = 304, Y2 = 342, TABS = 11, HELP = 44, MENU = 40, RX = 402;
  add('move', [[ls, [ls[0], Y1 - 12], [dp[0], Y1 - 12], dp], [[(ls[0] + dp[0]) / 2, Y1 - 12], [(ls[0] + dp[0]) / 2, Y1]]], [ls, dp], { x: (ls[0] + dp[0]) / 2, y: Y1, a: 'c' });
  add('scroll', [[rs, [rs[0], Y2]]], [rs], { x: rs[0], y: Y2, a: 'c' });
  add('choose', [[kb, [kb[0], Y1]]], [kb], { x: kb[0] - 12, y: Y1, a: 'l' });
  add('back', [[kr, [RX + 8, kr[1]]]], [kr], { x: RX, y: kr[1], a: 'l' });
  add('game', [[kt, [kt[0] + 18, kt[1] - 30], [RX + 8, kt[1] - 30]]], [kt], { x: RX, y: kt[1] - 30, a: 'l' });
  add('help', [[hb, [hb[0], HELP]]], [hb], { x: hb[0], y: HELP, a: 'c' });
  add('tabs', [[bl, [bl[0], TABS], [br[0], TABS], br]], [bl, br], { x: W / 2, y: TABS, a: 'c' });
  add('menu-l', [[tl, [tl[0] - 12, tl[1]], [tl[0] - 12, MENU]]], [tl], { x: tl[0] - 4, y: MENU, a: 'r' });
  add('menu-r', [[tr, [tr[0] + 12, tr[1]], [tr[0] + 12, MENU]]], [tr], { x: tr[0] + 4, y: MENU, a: 'l' });
  for (const j of Object.values(J)) j.at = { x: +(j.at.x / W * 100).toFixed(1), y: +(j.at.y / H * 100).toFixed(1), a: j.at.a };
  return J;
}

// Fit: the pad fills the middle of the figure, leaving room for labels round it.
S = 1; OX = 0; OY = 0;
const pts = [...SHELL.map(([x, y]) => proj([x, y, 0])), ...SHELL.map(([x, y]) => proj([x, y, TOP])), proj([-106, -96, 41.6]), proj([106, -96, 41.6])];
const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
const target = { x0: 128, x1: 392, y0: 64, y1: 284 };
S = Math.min((target.x1 - target.x0) / (box.x1 - box.x0), (target.y1 - target.y0) / (box.y1 - box.y0));
OX = W / 2; OY = target.y0 - box.y0 * S + ((target.y1 - target.y0) - (box.y1 - box.y0) * S) / 2;

const art = build();
const J = jobs();
const PAD = { w: W, h: H, art, jobs: J, dim: { 'trigger-l': 'menu-l', 'trigger-r': 'menu-r', 'bumper-l': 'tabs', 'bumper-r': 'tabs' } };
const here = dirname(fileURLToPath(import.meta.url));
const file = join(here, '..', 'gamepad.js');
const src = readFileSync(file, 'utf8');
const START = '/* <drawing> built by tools/gamepad.mjs: run it again rather than editing this block */';
const END = '/* </drawing> */';
const block = `${START}\nconst PAD = ${JSON.stringify(PAD)};\n${END}`;
writeFileSync(file, src.slice(0, src.indexOf(START)) + block + src.slice(src.indexOf(END) + END.length));
console.log(`gamepad: ${art.length} bytes of art, scale ${S.toFixed(3)}, jobs ${Object.keys(J).join(' ')}`);
