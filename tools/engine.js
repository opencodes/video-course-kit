// Lesson engine: timing helpers and ready-made teaching screens.
// A lesson.js file sets window.LESSON = {id, title, next, scenes, topic (optional): {1: fn, 2: fn, ...}}.
// Each scene function draws the whole screen for the current moment, using the helpers below.
let TL, now = 0, sig = '';
const canvas = document.getElementById('k');
c = canvas.getContext('2d');

// ---------- Time ----------
// at('3.2')           when line 3.2 starts
// at('3.2', 0.5)      halfway through line 3.2
// at('3.2', 'body')   about when the word "body" is spoken in line 3.2 (as written in the caption)
function at(id, where = 0) {
  const line = TL.byId[id];
  if (!line) throw new Error('No narration line ' + id);
  if (typeof where === 'string') {
    const i = line.caption.indexOf(where);
    if (i < 0) throw new Error(`"${where}" is not in line ${id}`);
    where = i / line.caption.length;
  }
  return line.start + where * (line.end - line.start);
}
const note = v => { sig += v.toFixed(3) + ','; return v; };
// p(...) goes from 0 to 1 over `dur` seconds, starting at that moment.
const pt = (time, dur = .5) => note(sg(now, time, dur));
const p = (id, where = 0, dur = .5) => pt(at(id, where), dur);
const e = (id, where = 0, dur = .5) => io(p(id, where, dur));
const on = (id, where = 0) => p(id, where, .001) > 0;
// span(a, b) is 1 between two moments and 0 outside them, with soft edges. Moments come from at().
const span = (a, b, soft = .35) => io(pt(a, soft)) * (1 - io(pt(b, soft)));
// Endless motion, for packets. Every frame then has to be drawn, so use it only while it helps.
const loop = (period, offset = 0) => note(((now / period + offset) % 1 + 1) % 1);
const mix = (a, b, k) => {
  const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = f(a), y = f(b);
  return '#' + x.map((v, i) => Math.round(L(v, y[i], k)).toString(16).padStart(2, '0')).join('');
};
const fade = (a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); };

// ---------- Screen parts ----------
function heading(s, k = 1) { fade(k, () => T(s, 90, 122, 54, C.ice, { w: 800 })); }
function tag(s, k = 1) { fade(k, () => T(s, 90, 1034, 24, C.mute, { w: 600 })); }
function chrome() {
  logo(1566, 60, 264, 64, true);
  T([LESSON.id, BRAND.course, LESSON.topic].filter(Boolean).join('  ·  '), 1830, 1034, 24, C.mute, { w: 600, al: 'right' });
}
function wrap(s, w, size, o = {}) {
  const lines = []; let line = '';
  for (const word of s.split(' ')) {
    if (line && W(line + ' ' + word, size, o) > w) { lines.push(line); line = word; } else line += (line ? ' ' : '') + word;
  }
  return [...lines, line];
}
function para(s, x, y, w, size, col = C.ice, o = {}) {
  const lines = wrap(s, w, size, o); lines.forEach((l, i) => T(l, x, y + i * size * 1.35, size, col, o)); return lines.length;
}
function card(x, y, w, h, col = C.line, k = 1, lw = 4) { fade(k, () => box(x, y + (1 - k) * 24, w, h, 16, C.panel, col, lw)); }
function cross(x, y, s, col, lw = 6) { ln(x - s / 2, y - s / 2, x + s / 2, y + s / 2, col, lw); ln(x + s / 2, y - s / 2, x - s / 2, y + s / 2, col, lw); }
// A packet: a small envelope
function packet(x, y, col = C.amber, s = 1) {
  box(x - 27 * s, y - 18 * s, 54 * s, 36 * s, 6 * s, col);
  c.save(); c.strokeStyle = C.ink; c.lineWidth = 3.5 * s; c.beginPath(); c.moveTo(x - 23 * s, y - 13 * s); c.lineTo(x, y + 4 * s); c.lineTo(x + 23 * s, y - 13 * s); c.stroke(); c.restore();
}

// ---------- Code and terminal ----------
const KEYWORDS = /^(import|from|def|return|if|else|elif|while|for|in|not|and|or|print|continue|break|class|True|False|None|with|as|try|except|raise|configure|interface|range|show|vlan|name|switchport|end)$/;
function paint(line, plain) {
  if (plain) return [[line, C.ice]];
  const out = [], re = /(#.*$)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(\s+|[^\w\s]|\d+)/g; let m;
  while ((m = re.exec(line))) out.push([m[0], m[1] ? C.mute : m[2] ? C.teal : m[3] && KEYWORDS.test(m[3]) ? C.blue : C.ice]);
  return out;
}
// lines: strings. o.size, o.lh line height, o.hl {lineIndex: 0..1} lights a line, o.dim 0..1 fades the others,
// o.show(i) 0..1 reveals a line, o.plain turns syntax colors off.
function code(lines, x, y, w, o = {}) {
  const size = o.size || 34, lh = o.lh || size * 1.6, hl = o.hl || {}, dim = o.dim || 0;
  lines.forEach((line, i) => {
    const h = hl[i] || 0, k = o.show ? o.show(i) : 1, yy = y + i * lh;
    if (k <= 0) return;
    if (h > 0) fade(h, () => { box(x - 22, yy - size * 1.06, w, lh * .94, 8, tint(C.amber, .16)); box(x - 22, yy - size * 1.06, 8, lh * .94, 4, C.amber); });
    fade(k * L(1, .32, dim * (1 - h)), () => { let xx = x; for (const [s, col] of paint(line, o.plain)) { T(s, xx, yy, size, o.colors?.[i] || col, { f: M, w: 500 }); xx += W(s, size, { f: M, w: 500 }); } });
  });
}
function codePanel(lines, x, y, w, o = {}) {
  const size = o.size || 34, lh = o.lh || size * 1.6, h = lines.length * lh + 70 + (o.file ? 56 : 0);
  box(x, y, w, h, 16, C.panel, C.line, 3);
  if (o.file) { T(o.file, x + 36, y + 46, 26, C.mute, { f: M, w: 500 }); ln(x, y + 66, x + w, y + 66, C.line, 3); }
  code(lines, x + 36, y + (o.file ? 56 : 0) + 35 + size, w - 28, { ...o, size, lh });
  return h;
}
// Terminal window. rows: [{t: text, k: 0..1, cmd: true to type it out, col}]. o.label says where the output came from.
function terminal(x, y, w, h, rows, o = {}) {
  const size = o.size || 32, lh = o.lh || size * 1.6;
  box(x, y, w, h, 16, C.deep, C.line, 3);
  ['#FF6464', '#FFB224', '#62DC7A'].forEach((col, i) => dot(x + 34 + i * 30, y + 32, 8, col));
  if (o.label) T(o.label, x + w - 28, y + 41, 24, C.mute, { w: 600, al: 'right' });
  ln(x, y + 62, x + w, y + 62, C.line, 3);
  rows.forEach((r, i) => {
    const yy = y + 62 + 30 + size + i * lh, k = r.k ?? 1; if (k <= 0) return;
    if (r.cmd) { const n = Math.ceil(r.t.length * k); T((o.prompt ?? '$ '), x + 32, yy, size, C.teal, { f: M, w: 600 }); T(r.t.slice(0, n), x + 32 + W(o.prompt ?? '$ ', size, { f: M, w: 600 }), yy, size, r.col || C.ice, { f: M, w: 500 }); }
    else fade(k, () => T(r.t, x + 32, yy, size, r.col || C.ice, { f: M, w: 500 }));
  });
}

// ---------- Ready-made scenes ----------
function titleCard(t0) {
  const k = pt(t0, 1.1), out2 = 1 - io(pt(t0 + TL.titleSeconds - .35, .35));
  waves(note(now), .5 * out2, .5);
  fade(out2, () => {
    logo(90, 80, 420, 74);
    T([LESSON.id, BRAND.course, LESSON.topic].filter(Boolean).join('  ·  '), 90, 400, 36, C.teal, { w: 700, a: io(k * 2) });
    wrap(LESSON.title, 1500, 100, { w: 800 }).forEach((l, i) => R(l, 90, 530 + i * 124, 100, C.ice, cl(k * 1.6 - .25 - i * .15), { w: 800 }));
  });
}
// While the voice leads in and the area under the heading is empty for more than 0.7 s, the next picture
// is shown faintly (30%). Check in the quiz that this does not give an answer away.
// Standard last scene. q: {ask, title (optional), options: [3 strings], right: index, why: [text or null for each option]}
// For a practice video with many questions, call it once per scene with q.title and without recap and next.
// ids: {ask, options, answer, recap, next} are narration line IDs. The pause after `options` runs the countdown.
function questionScene(q, recap, ids) {
  const r = ids.recap ? p(ids.recap, 0, .4) : 0, a = e(ids.answer, 0, .4), line = TL.byId[ids.options], wait = line.pause;
  fade(1 - io(r), () => {
    heading(q.title || 'Your turn');
    para(q.ask, 90, 240, 1500, 46, C.ice, { w: 700 });
    q.options.forEach((s, i) => {
      const letter = 'ABC'[i], k = e(ids.options, line.caption.includes(letter + ':') ? letter + ':' : i * .33, .4), good = i === q.right, y = 400 + i * 170;
      const col = good ? mix(C.line, C.green, a) : C.line;
      fade(k * (good ? 1 : L(1, .45, a)), () => {
        box(90, y, 1500, 140, 16, C.panel, col, good ? L(4, 7, a) : 4);
        dot(170, y + 70, 38, good ? mix(C.line, C.green, a) : C.line);
        T(letter, 170, y + 84, 40, good && a > .5 ? C.ink : C.ice, { w: 800, al: 'center' });
        const why = q.why?.[i]; T(s, 240, y + 84 - (why ? 26 * a : 0), 40, C.ice, { w: 700 });
        if (why) T(why, 240, y + 112, 30, good ? C.green : C.mute, { w: 600, a });
        if (good) tick(1520, y + 70, 46, C.green, a, 9);
      });
    });
    const left = now - line.end;
    if (left > 0 && left < wait) {
      const q2 = note(left / wait); c.save(); c.strokeStyle = C.line; c.lineWidth = 14; c.beginPath(); c.arc(1715, 640, 84, 0, 7); c.stroke();
      c.strokeStyle = C.amber; c.beginPath(); c.arc(1715, 640, 84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - q2)); c.stroke(); c.restore();
      T(String(Math.ceil(wait - left)), 1715, 667, 76, C.ice, { w: 800, al: 'center' });
    }
  });
  if (r > 0) fade(io(r), () => {
    heading(q.recapTitle || 'Remember three things');
    recap.forEach(([big, small, where], i) => {
      const k = e(...(Array.isArray(where) ? where : [ids.recap, where]), .5), y = 230 + i * 215;
      card(90, y, 1500, 180, C.teal, k);
      fade(k, () => { T(String(i + 1), 170, y + 114, 72, C.teal, { w: 800, al: 'center' }); T(big, 270, y + 82, 46, C.ice, { w: 800 }); T(small, 270, y + 138, 34, C.mute, { w: 600 }); });
    });
    const n = e(ids.next, 0, .5); fade(n, () => { T('Next', 90, 950, 36, C.amber, { w: 800 }); T(LESSON.next, 200, 950, 36, C.ice, { w: 700 }); });
  });
}

// ---------- Drawing one frame ----------
function draw(t) {
  now = t; sig = '';
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = C.ink; c.fillRect(0, 0, 1920, 1080);
  if (t < TL.scenes[0].start) { titleCard(0); return; }
  const s = [...TL.scenes].reverse().find(s => t >= s.start), last = s === TL.scenes[TL.scenes.length - 1];
  sig = s.n + ':';
  const a = io(pt(s.start, .35)) * (last ? 1 : 1 - io(pt(s.end - .25, .25)));
  fade(a, () => LESSON.scenes[s.n]());
  const g = PREVIEW.find(g => t >= g.from && t < g.to + .5);  // while the voice leads in, show the next picture faintly
  if (g && g.to >= s.start && g.to < s.end) { const k = .3 * io(pt(Math.max(g.from, s.start), .4)) * (1 - io(pt(g.to, .5))); now = g.to + .7; fade(k, () => LESSON.scenes[s.n]()); now = t; sig += 'p' + k.toFixed(3); }
  chrome();
  const end = 1 - io(pt(TL.total - .6, .6)); if (end < 1) { c.globalAlpha = 1 - end; c.fillStyle = C.ink; c.fillRect(0, 0, 1920, 1080); c.globalAlpha = 1; }
}
let PREVIEW = [];
// Stretches longer than min seconds where the area between the heading and the footer is almost empty
function emptyParts(min) {
  const k = Object.assign(document.createElement('canvas'), { width: 160, height: 66 }), x = k.getContext('2d', { willReadFrequently: true }), out = []; let from = null;
  for (let t = TL.scenes[0].start + .25; t < TL.total - .6; t += .25) {
    draw(t); x.drawImage(canvas, 0, 230, 1920, 710, 0, 0, 160, 66);
    const d = x.getImageData(0, 0, 160, 66).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 150) n++;
    if (n < 25) from ??= t; else { if (from !== null && t - from > min) out.push({ from, to: t }); from = null; }
  }
  return out;
}
let lastSig = null;
// Returns a JPEG, or '' when the picture is the same as the previous frame.
function frame(t, quality) { draw(t); if (sig === lastSig) return ''; lastSig = sig; return canvas.toDataURL('image/jpeg', quality).slice(23); }
function start(timeline) {
  TL = timeline; TL.byId = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  return Promise.all(['500', '600', '700', '800'].map(w => w + ' 40px Montserrat').concat(['400 40px Poppins', 'italic 800 40px Poppins', '500 40px "Red Hat Mono"', '600 40px "Red Hat Mono"'])
    .map(f => document.fonts.load(f)).concat(LOGO ? LOGO.decode() : [])).then(() => { PREVIEW = []; try { PREVIEW = emptyParts(.7); } catch (e) {} lastSig = null; return true; });
}
