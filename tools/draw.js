// Ready-made drawings in the house style: flat panels, thick thin-colored outlines, simple line icons, one highlight at a time.
// Loaded after engine.js, so every lesson.js can use them. k is always 0..1, usually from e('3.2', 'word').
// See example/style-gallery for a picture of each one, and STYLE.md for when to use what.
const fill = (col, a) => tint(col, a);
const between = (a, b) => span(at(...[].concat(a)), at(...[].concat(b)));
// Two screens that never overlap: fade(was(k), old) and fade(will(k), new)
const was = k => cl(1 - 2 * k), will = k => cl(2 * k - 1);
const center = (s, x, y, size, col = C.ice, o = {}) => T(s, x, y, size, col, { w: 700, al: 'center', ...o });

// ---------- Boxes and labels ----------
// A labelled box around a center point
function node(x, y, w, h, name, sub, col = C.teal, k = 1, o = {}) {
  fade(k, () => {
    box(x - w / 2, y - h / 2, w, h, 14, o.fill || C.panel, col, o.lw || 4);
    const z = o.size || 38, z2 = o.subSize || 28, all = z + z2 * 1.3;
    center(name, x, sub ? y - all / 2 + z * .84 : y + z * .35, z, o.ink || C.ice, { w: 800, f: o.f });
    if (sub) center(sub, x, y + all / 2 - z2 * .16, z2, C.mute, { w: 600 });
  });
}
function pill(s, x, y, col = C.amber, k = 1, size = 32) { fade(k, () => { const w = W(s, size, { w: 800 }) + 56; box(x - w / 2, y - size, w, size * 2, size, C.panel, col, 4); center(s, x, y + size * .35, size, C.ice, { w: 800 }); }); }
// A row with a colored bar, a title and one line of explanation
function row(x, y, w, h, title, sub, col = C.teal, k = 1, size = 42) {
  fade(k, () => { const yy = y + (1 - k) * 18; box(x, yy, w, h, 12, C.panel); box(x, yy, 10, h, 4, col);
    T(title, x + 40, yy + (sub ? h / 2 - 8 : h / 2 + size * .35), size, C.ice, { w: 800 }); if (sub) T(sub, x + 40, yy + h / 2 + 40, 32, C.mute, { w: 600 }); });
}
// A list line with a sign: '+' good, '-' bad, anything else a dot
function point(sign, s, x, y, k = 1, size = 36) { fade(k, () => { const yy = y - size * .33; sign === '+' ? tick(x + 14, yy, 30, C.green) : sign === '-' ? cross(x + 14, yy, 24, C.red) : dot(x + 14, yy, 9, C.amber); T(s, x + 50, y, size, C.ice, { w: 600 }); }); }
// The one line to take away from a screen
function foot(s, k = 1, col = C.amber, y = 940) { fade(k, () => { box(90, y - 62, 1740, 96, 14, fill(col, .12), col, 4); T(s, 130, y, 40, C.ice, { w: 800 }); }); }
// One layer of a stack; it drops into place
function layer(x, y, w, h, s, col = C.teal, k = 1, size = 34) { fade(k, () => { const yy = y - (1 - k) * 40; box(x, yy, w, h, 10, C.panel, col, 4); center(s, x + w / 2, yy + h / 2 + size * .35, size, C.ice, { w: 800 }); }); }
// Where we are in a series of steps, at the bottom of the screen
function steps(names, active, y = 930) { const w = 1740 / names.length; names.forEach((s, i) => fade(i === active ? 1 : .4, () => { box(90 + i * w + 8, y - 36, w - 16, 64, 32, i === active ? fill(C.amber, .16) : C.panel, i === active ? C.amber : C.line, 4); center(`${i + 1}. ${s}`, 90 + i * w + w / 2, y + 7, 30, C.ice, { w: 800 }); })); }
function browser(x, y, w, h, title, k = 1) { fade(k, () => { box(x, y, w, h, 14, C.deep, C.line, 4); [C.red, C.amber, C.green].forEach((q, i) => dot(x + 28 + i * 24, y + 28, 7, q)); box(x + 110, y + 12, w - 130, 34, 17, C.panel); T(title, x + 128, y + 37, 24, C.mute, { f: M, w: 500 }); ln(x, y + 58, x + w, y + 58, C.line, 3); }); }
// rows: lists of cells, the first is the head. reveal(r, i) gives 0..1
function table(x, y, widths, h, rows, reveal = () => 1, size = 32) {
  rows.forEach((cells, r) => { let xx = x; cells.forEach((s, i) => { fade(reveal(r, i), () => { box(xx, y + r * h, widths[i] - 10, h - 10, 8, r ? C.panel : fill(C.teal, .16)); T(s, xx + 26, y + r * h + (h - 10) / 2 + size * .36, size, r && i ? C.ice : C.teal, { w: i && r ? 600 : 800 }); }); xx += widths[i]; }); });
}

// ---------- Icons ----------
// icon(kind, x, y, {s: size, col, label, sub, k}) draws a line icon about 110 px wide around x, y.
const ICONS = {
  pc(q) { box(-56, -46, 112, 74, 8, C.panel, q, 5); ln(0, 28, 0, 46, q, 5); ln(-30, 48, 30, 48, q, 5); },
  phone(q) { box(-30, -56, 60, 112, 12, C.panel, q, 5); ln(-9, 42, 9, 42, q, 5); },
  server(q) { for (let i = 0; i < 3; i++) { box(-46, -54 + i * 37, 92, 32, 6, C.panel, q, 5); dot(-28, -38 + i * 37, 5, q); ln(-6, -38 + i * 37, 30, -38 + i * 37, q, 4); } },
  switch(q) { box(-64, -40, 128, 80, 10, C.panel, q, 5); arrow(-6, -16, 46, -16, q, 5, 1); arrow(6, 14, -46, 14, q, 5, 1); },
  router(q) { dot(0, 0, 54, C.panel, q, 5); for (const [a, b, d, f] of [[-34, 0, -8, 0], [34, 0, 8, 0], [0, -8, 0, -36], [0, 8, 0, 36]]) arrow(a, b, d, f, q, 5, 1); },
  firewall(q) { box(-50, -50, 100, 100, 6, C.panel, q, 5); for (const y of [-17, 16]) ln(-50, y, 50, y, q, 4); ln(0, -50, 0, -17, q, 4); ln(-25, -17, -25, 16, q, 4); ln(25, -17, 25, 16, q, 4); ln(0, 16, 0, 50, q, 4); },
  balancer(q) { dot(0, 0, 54, C.panel, q, 5); for (const y of [-26, 0, 26]) arrow(-10, 0, 36, y, q, 5, 1); ln(-38, 0, -10, 0, q, 5); },
  terminal(q) { box(-56, -46, 112, 92, 8, C.panel, q, 5); center('>_', 0, 14, 40, q, { f: M, w: 600 }); },
  cloud(q) { c.beginPath(); c.moveTo(-50, 32); c.arc(-50, 6, 26, Math.PI / 2, Math.PI * 1.45); c.arc(-14, -20, 32, Math.PI * 1.1, Math.PI * 1.85); c.arc(32, -8, 27, Math.PI * 1.35, Math.PI * .03); c.arc(54, 12, 20, Math.PI * 1.5, Math.PI / 2); c.closePath(); shape(q); },
  database(q) { c.beginPath(); c.moveTo(-44, -34); c.lineTo(-44, 34); c.ellipse(0, 34, 44, 16, 0, Math.PI, 0, true); c.lineTo(44, -34); shape(q); c.beginPath(); c.ellipse(0, -34, 44, 16, 0, 0, 7); shape(q); for (const y of [-10, 13]) { c.beginPath(); c.ellipse(0, y, 44, 16, 0, Math.PI, 0, true); c.stroke(); } },
  file(q) { c.beginPath(); c.moveTo(-40, -54); c.lineTo(18, -54); c.lineTo(40, -32); c.lineTo(40, 54); c.lineTo(-40, 54); c.closePath(); shape(q); ln(18, -54, 18, -32, q, 5); ln(18, -32, 40, -32, q, 5); for (let i = 0; i < 3; i++) ln(-22, -10 + i * 20, 22 - i * 8, -10 + i * 20, q, 4); },
  lock(q) { c.strokeStyle = q; c.lineWidth = 9; c.beginPath(); c.moveTo(-25, -4); c.lineTo(-25, -22); c.arc(0, -22, 25, Math.PI, 0); c.lineTo(25, -4); c.stroke(); box(-42, -6, 84, 60, 9, C.panel, q, 5); dot(0, 20, 8, q); ln(0, 22, 0, 36, q, 6); },
  user(q) { dot(0, -26, 24, C.panel, q, 5); c.beginPath(); c.moveTo(-46, 50); c.arc(0, 50, 46, Math.PI, 0); c.closePath(); shape(q); },
  agent(q) { ln(0, -58, 0, -38, q, 5); dot(0, -58, 6, q); box(-50, -36, 100, 76, 16, C.panel, q, 5); dot(-20, -4, 8, q); dot(20, -4, 8, q); ln(-16, 20, 16, 20, q, 5); ln(-62, -8, -62, 12, q, 6); ln(62, -8, 62, 12, q, 6); },
  tool(q) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ln(Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a) * 54, Math.sin(a) * 54, q, 16); } dot(0, 0, 38, C.panel, q, 6); dot(0, 0, 13, null, q, 5); },
  chat(q) { c.beginPath(); c.roundRect(-56, -44, 112, 72, 16); shape(q); c.beginPath(); c.moveTo(-26, 28); c.lineTo(-30, 54); c.lineTo(2, 28); shape(q); ln(-23, 28, -1, 28, C.panel, 8); for (const x of [-26, 0, 26]) dot(x, -8, 7, q); },
};
function shape(q) { c.fillStyle = C.panel; c.fill(); c.strokeStyle = q; c.lineWidth = 5; c.stroke(); }
function icon(kind, x, y, o = {}) {
  if (!ICONS[kind]) throw new Error('No icon "' + kind + '". There are: ' + Object.keys(ICONS).join(', '));
  const s = o.s || 1; fade(o.k ?? 1, () => {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; ICONS[kind](o.col || C.teal); c.restore();
    if (o.label) center(o.label, x, y + 60 * s + 42, 32, C.ice, { w: 800 }); if (o.sub) center(o.sub, x, y + 60 * s + 82, 28, C.mute, { w: 600 });
  });
}

// ---------- Movement ----------
// A packet that travels while k goes from 0 to 1; it is hidden at both ends unless keep is set
function fly(k, x1, y1, x2, y2, col = C.amber, s = 1, keep) { if (k > 0 && (k < 1 || keep)) packet(L(x1, x2, io(k)), L(y1, y2, io(k)), col, s); }

// ---------- Graphs: only measured, calculated or cited numbers, with the source in tag() ----------
// data: [[label, value]]. o.grow(i) 0..1 raises a bar, o.col(i) its color, o.ticks the number of grid lines, o.fmt(v) the label
function bars(x, y, w, h, data, max, o = {}) {
  const step = w / data.length, bw = step * .62;
  for (let i = 0; i <= (o.ticks || 0); i++) { const v = o.ticks ? max / o.ticks * i : 0, yy = y + h - h * v / max; ln(x, yy, x + w, yy, C.line, 2); T(String(v), x - 18, yy + 10, 28, C.mute, { w: 600, al: 'right' }); }
  ln(x, y + h, x + w, y + h, C.mute, 3);
  data.forEach(([l, v], i) => { const k = o.grow ? o.grow(i) : 1, bh = h * v / max * k, xx = x + i * step + (step - bw) / 2;
    if (bh > .5) box(xx, y + h - bh, bw, bh, Math.min(6, bh / 2), o.col ? o.col(i) : C.teal);
    fade(k, () => center(String(o.fmt ? o.fmt(v) : v), xx + bw / 2, y + h - bh - 16, 38, C.ice, { w: 800 })); center(l, xx + bw / 2, y + h + 48, 34); });
}
// Axes for a line graph. Returns two functions that turn values into screen positions, for curve() and dot()
function axes(x, y, w, h, xmax, ymax, xticks, yticks, xname, yname) {
  const X = v => x + w * v / xmax, Y = v => y + h - h * v / ymax;
  yticks.forEach(v => { ln(x, Y(v), x + w, Y(v), C.line, 2); T(String(v), x - 18, Y(v) + 10, 28, C.mute, { w: 600, al: 'right' }); });
  xticks.forEach(v => center(String(v), X(v), y + h + 42, 28, C.mute, { w: 600 }));
  ln(x, y + h, x + w, y + h, C.mute, 3); T(xname, x + w, y + h + 86, 28, C.mute, { w: 600, al: 'right' }); T(yname, x, y - 26, 28, C.mute, { w: 600 }); return [X, Y];
}
function curve(pts, col = C.teal, k = 1, lw = 6) {
  if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); const n = (pts.length - 1) * k;
  pts.forEach(([x, y], i) => { if (!i) c.moveTo(x, y); else if (i <= n) c.lineTo(x, y); else if (i - 1 < n) { const [a, b] = pts[i - 1], f = n - i + 1; c.lineTo(L(a, x, f), L(b, y, f)); } }); c.stroke(); c.restore();
}

// ---------- Sequence diagrams: solid arrow is a request, dashed arrow is a reply ----------
function lifelines(names, xs, y0, y1, k = 1) { names.forEach((s, i) => { ln(xs[i], y0 + 44, xs[i], y1, C.mute, 4, k, [14, 12]); node(xs[i], y0, Math.max(230, W(s, 38, { w: 800 }) + 60), 84, s, null, i ? C.teal : C.blue, k); }); }
function call(x1, x2, y, request, reply, k, kr) {
  const d = Math.sign(x2 - x1), mid = (x1 + x2) / 2; arrow(x1 + 4 * d, y, x2 - 4 * d, y, C.blue, 6, k); fade(cl(k * 3 - 1.4), () => center(request, mid, y - 16, 32, C.ice, { f: M, w: 600 }));
  if (kr > 0) { const y2 = y + 74; ln(x2 - 4 * d, y2, L(x2 - 4 * d, x1 + 26 * d, kr), y2, C.green, 5, 1, [16, 11]); fade(cl(kr * 4 - 3), () => arrow(x1 + 30 * d, y2, x1 + 4 * d, y2, C.green, 6, 1)); fade(cl(kr * 3 - 1.4), () => center(reply, mid, y2 - 14, 30, C.green, { f: M, w: 600 })); }
}
function frameBox(x, y, w, h, name, label, k = 1, col = C.amber) { fade(k, () => { const n = W(name, 32, { w: 800 }) + 40; box(x, y, w, h, 10, null, col, 5); box(x, y, n, 52, 8, col); T(name, x + 20, y + 38, 32, C.ink, { w: 800 }); if (label) T(label, x + n + 20, y + 38, 32, col, { w: 800 }); }); }
// Lights lines of a code panel between two moments: hl: glow([[line or [lines], [id, word], [id, word]], ...])
const glow = list => { const h = {}; for (const [i, a, b] of list) for (const j of [].concat(i)) h[j] = Math.max(h[j] || 0, between(a, b)); return h; };
