// Opens a lesson page in an installed Chrome, Edge or Chromium. No npm packages are needed, only Node.js 22 or newer.
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const KIT = path.join(__dirname, '..'), CHANNEL = process.env.KIT_CHANNEL || path.join(KIT, 'channel');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));

// ---------- Channel and course settings ----------
// folder: a lesson folder. course.json is looked for there and in each folder above it.
function brand(folder) {
  const file = ['channel.json', 'channel.example.json'].map(f => path.join(CHANNEL, f)).find(fs.existsSync), ch = json(file);
  let course = {}, dir = path.resolve(folder);
  for (;;) { const f = path.join(dir, 'course.json'); if (fs.existsSync(f)) { course = json(f); break; } const up = path.dirname(dir); if (up === dir) break; dir = up; }
  const logo = ch.logo ? path.resolve(CHANNEL, ch.logo) : '';
  if (logo && !fs.existsSync(logo)) throw new Error('Logo file not found: ' + logo);
  const type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' }[path.extname(logo).toLowerCase()];
  return { name: ch.name, course: course.label || '', theme: { ...ch.theme, ...course.theme }, logo: logo ? `data:${type};base64,` + fs.readFileSync(logo).toString('base64') : '' };
}
const DEVANAGARI = 'unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC;';
function fonts() {
  const names = { montserrat: 'Montserrat', poppins: 'Poppins', 'red-hat-mono': '"Red Hat Mono"' };
  return fs.readdirSync(path.join(__dirname, 'fonts')).filter(f => f.endsWith('.woff2')).map(f => {
    const [, family, script, weight, style] = f.match(/^(.+)-(latin|devanagari)-(\d+)-(\w+)\.woff2$/), hindi = script === 'devanagari';
    const face = n => `@font-face{font-family:${n};font-weight:${weight};font-style:${style};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64')});${hindi ? DEVANAGARI : ''}}`;
    return face(names[family]) + (hindi && style === 'normal' ? face('Montserrat') : '');
  }).join('\n');
}

// ---------- Browser ----------
function browserPath() {
  const local = process.env.LOCALAPPDATA || '', win = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], local].filter(Boolean);
  const list = [process.env.KIT_BROWSER, ...win.flatMap(d => [d + '/Google/Chrome/Application/chrome.exe', d + '/Microsoft/Edge/Application/msedge.exe']),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap(n => ['/usr/bin/' + n, '/snap/bin/' + n]), '/opt/pw-browsers/chromium'];
  const found = list.find(f => f && fs.existsSync(f)); if (!found) throw new Error('No Chrome, Edge or Chromium found. Install one, or set KIT_BROWSER to its program file.');
  return found;
}
// Loads html in a hidden browser of its own. Returns { run(code), shot(x, y, w, h), close() }.
async function open(html, width = 1920, height = 1080) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-')), file = path.join(home, 'page.html'); fs.writeFileSync(file, html);
  const args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + path.join(home, 'profile'), '--no-first-run', '--disable-gpu', '--mute-audio', '--hide-scrollbars'];
  if (process.platform === 'linux') args.push('--no-sandbox');
  const child = spawn(browserPath(), [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let s = ''; const timer = setTimeout(() => { child.kill(); no(new Error('The browser did not start:\n' + s)); }, 30000);
    child.stderr.on('data', d => { s += d; const m = s.match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(timer); ok(m[1]); } }); });
  const ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('No connection to the browser')); });
  let id = 0, session; const waiting = new Map(), events = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else events.get(d.method)?.(d.params); };
  ws.onclose = () => { for (const w of waiting.values()) w.no(new Error('The browser closed')); };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId: session })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await send('Page.enable'); await send('Runtime.enable');
  let problem = ''; events.set('Runtime.exceptionThrown', p => { problem ||= p.exceptionDetails.exception?.description || p.exceptionDetails.text; });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const loaded = new Promise(ok => events.set('Page.loadEventFired', ok));
  await send('Page.navigate', { url: require('url').pathToFileURL(file).href }); await loaded;
  const close = async () => { try { await Promise.race([send('Browser.close'), new Promise(r => setTimeout(r, 3000))]); } catch {} ws.close(); child.kill();
    for (let i = 0; i < 20; i++) try { fs.rmSync(home, { recursive: true, force: true }); break; } catch { await new Promise(r => setTimeout(r, 200)); } };
  if (problem) { await close(); throw new Error(problem); }
  const run = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const shot = async (x, y, w, h) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width: w, height: h, scale: 1 }, captureBeyondViewport: true })).data, 'base64');
  return { run, shot, close };
}
async function openLesson(lesson, timeline) {
  const script = s => '<script>' + s.replace(/<\/script/gi, '<\\/script') + '</script>', read = f => fs.readFileSync(f, 'utf8');
  const page = await open(`<!DOCTYPE html><meta charset="utf-8"><style>${fonts()}</style><body style="margin:0"><canvas id="k" width="1920" height="1080"></canvas>`
    + script('const BRAND=' + JSON.stringify(brand(lesson))) + ['style.js', 'engine.js', 'draw.js'].map(f => script(read(path.join(__dirname, f)))).join('') + script(read(path.join(lesson, 'lesson.js'))));
  try { await page.run(`start(${JSON.stringify(timeline)})`); } catch (e) { await page.close(); throw e; }
  return page;
}
module.exports = { open, openLesson, brand, fonts, json };
