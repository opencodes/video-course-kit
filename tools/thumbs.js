// Draw YouTube thumbnails, 1280 x 720: node thumbs.js COURSE_DIR [V01 V02 ...]
// Reads COURSE_DIR/youtube/thumbs.json, a list such as:
//   { "id": "V01", "title": ["What is", "*404*?"], "foot": "HTTP basics", "art": { "type": "cards", "items": [["200", "It worked", "green"], ["404", "Not found", "red"]] } }
// *word* is drawn in the highlight color. Art types: cards, flow (items are texts, *text* is lit), code (lines), quiz ("text"), big ("text", "small").
const fs = require('fs'), path = require('path'), { open, brand, fonts, json } = require('./page');
(async () => {
  const [, , dir, ...only] = process.argv, b = brand(dir), out = path.join(dir, 'youtube', 'thumbnails'); fs.mkdirSync(out, { recursive: true });
  const C = { ink: '#050E12', deep: '#071A21', teal: '#1FD6C1', amber: '#FFB224', ice: '#EAF7F5', mute: '#8FB0B5', blue: '#5AA2FF', green: '#62DC7A', red: '#FF6464', ...b.theme };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), lit = s => esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
  const art = a => ({
    cards: () => a.items.map(([big, small, col]) => `<div class="card fit" style="border-color:${C[col] || 'transparent'}"><b style="color:${C[col] || C.ice}">${esc(big)}</b><span>${esc(small)}</span></div>`).join(''),
    flow: () => a.items.map(s => `<div class="node ${s.startsWith('*') ? 'hot' : ''}">${esc(s.replace(/\*/g, ''))}</div>`).join('<i></i>'),
    code: () => `<div class="code">${a.lines.map(l => `<p>${lit(l) || '&nbsp;'}</p>`).join('')}</div>`,
    quiz: () => `<div class="big"><strong>?</strong><b>${esc(a.text || '')}</b><div class="abc"><u>A</u><u>B</u><u>C</u></div></div>`,
    big: () => `<div class="big"><strong>${esc(a.text)}</strong><b>${esc(a.small || '')}</b></div>` })[a.type]();
  const list = json(path.join(dir, 'youtube', 'thumbs.json')).filter(t => !only.length || only.includes(t.id));
  const page = await open(`<!DOCTYPE html><meta charset="utf-8"><style>${fonts()}*{box-sizing:border-box;margin:0}body{width:1280px}
.t{position:relative;width:1280px;height:720px;overflow:hidden;background:${C.ink};color:${C.ice};font-family:Montserrat}
.side{position:absolute;inset:0;background:linear-gradient(30deg,${C.blue},${C.teal});clip-path:polygon(56% 0,100% 0,100% 100%,48.5% 100%)}
.top{position:absolute;left:52px;top:44px;display:flex;align-items:center;gap:26px;font:800 34px Montserrat}.top img{height:58px;max-width:330px;object-fit:contain}
.top s{text-decoration:none;font-size:38px;border:4px solid ${C.amber};color:${C.amber};border-radius:14px;padding:2px 16px}
h1{position:absolute;left:52px;top:130px;height:470px;display:flex;flex-direction:column;justify-content:center;font:italic 800 124px/1.18 Poppins;letter-spacing:-.02em}h1 div{white-space:nowrap;width:max-content}
mark{background:none;color:${C.amber}}.foot{position:absolute;left:52px;bottom:44px;font:800 34px Montserrat;color:${C.teal}}
.art{position:absolute;left:712px;top:50px;width:524px;height:620px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.card,.node,.code,.big{background:${C.deep};border:6px solid transparent;border-radius:22px;padding:18px 30px}.card b{display:block;font:800 54px/1.2 Montserrat;white-space:nowrap;width:max-content}.card span{display:block;font:700 34px/1.3 Montserrat;color:${C.mute};white-space:nowrap;width:max-content}
.node{text-align:center;font:800 48px/1 Montserrat;padding:28px 10px;white-space:nowrap}.hot{color:${C.amber};border-color:${C.amber}}.a-flow i{align-self:center;border:24px solid transparent;border-top:28px solid ${C.deep};border-bottom:0;margin:-8px 0}
.code p{font:600 44px/1.42 "Red Hat Mono";white-space:pre;width:max-content}.big{text-align:center;padding:40px 14px}.big strong{display:block;font:italic 800 220px/1 Poppins;color:${C.amber};white-space:nowrap;width:max-content;margin:auto}.big b{font:800 44px/1.4 Montserrat}
.abc{display:flex;gap:22px;justify-content:center;margin-top:22px}.abc u{text-decoration:none;width:98px;height:98px;border-radius:49px;border:6px solid ${C.mute};font:800 52px/86px Montserrat}</style>
${list.map(t => `<div class="t" id="${esc(t.id)}"><div class="side"></div><div class="top">${b.logo ? `<img src="${b.logo}">` : esc(b.name)}<s>${esc(t.id)}</s></div><h1>${t.title.map(l => `<div>${lit(l)}</div>`).join('')}</h1><div class="foot">${esc(t.foot || b.course)}</div><div class="art a-${t.art.type}">${art(t.art)}</div></div>`).join('')}`, 1280, 720);
  const small = await page.run(`document.fonts.ready.then(() => { const out = [];
    const fit = (box, items, max, min, tall) => { let s = parseFloat(getComputedStyle(items[0]).fontSize); while (s > 16 && (items.some((e, i) => e.scrollWidth > (max[i] ?? max[0])) || (tall && box.offsetHeight > tall))) { s--; items.forEach(e => e.style.fontSize = s + 'px'); } if (s < min) out.push(box.closest('.t').id + ': "' + items[0].textContent.slice(0, 30) + '" is only ' + s + ' px, shorten it'); };
    for (const t of document.querySelectorAll('.t')) { const h = t.querySelector('h1'), lines = [...h.children]; fit(h, lines, [600, 585, 565, 550], 80, 0);
      for (const e of t.querySelectorAll('.card b,.card span')) fit(e, [e], [452], 30); for (const e of t.querySelectorAll('.node')) fit(e, [e], [512], 34); for (const e of t.querySelectorAll('.big strong')) fit(e, [e], [480], 90);
      const code = t.querySelector('.code'); if (code) fit(code, [...code.querySelectorAll('p')], [452], 34, 600);
      const a = t.querySelector('.art'); if (a.scrollHeight > 622) out.push(t.id + ': the picture is too tall, use fewer items'); } return out; })`);
  small.forEach(s => console.log(s));
  for (const [i, t] of list.entries()) fs.writeFileSync(path.join(out, t.id + '.png'), await page.shot(0, i * 720, 1280, 720));
  await page.close(); console.log(list.length, 'thumbnails in', out);
})().catch(e => { console.error(e.message); process.exit(1); });
