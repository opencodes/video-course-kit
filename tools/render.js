// Draw a lesson. Needs Node.js, ffmpeg and Chrome or Edge.
//   node render.js LESSON_DIR check                find cue and code errors without saving pictures
//   node render.js LESSON_DIR stills 12.5 40 ...   save test pictures at those seconds
//   node render.js LESSON_DIR stills 3.2 3.4+0.5   or at a narration line (plus seconds)
//   node render.js LESSON_DIR video                write build/picture.mp4
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process'), { openLesson, json } = require('./page');
const FPS = 30, WORKERS = 4;
(async () => {
  const [, , dir, mode, ...times] = process.argv, lesson = path.resolve(dir), build = path.join(lesson, 'build');
  const timeline = json(path.join(build, 'timeline.json'));
  if (mode === 'check') {
    const page = await openLesson(lesson, timeline);
    const [errors, faint] = await page.run(`(() => { const out = new Set(); for (let t = 0; t < TL.total; t += .25) try { draw(t); } catch (e) { out.add('Scene ' + TL.scenes.findLast(s => s.start <= t)?.n + ': ' + e.message); }
      return [[...out], PREVIEW.map(g => g.from.toFixed(1) + '-' + g.to.toFixed(1)).join(' ')]; })()`);
    if (faint) console.log('Faint preview of the next picture at', faint, '(it must not give a quiz answer away)');
    console.log(errors.length ? errors.join('\n') : 'No errors in the pictures'); await page.close(); process.exitCode = errors.length ? 1 : 0; return;
  }
  if (mode === 'stills') {
    const page = await openLesson(lesson, timeline), out = path.join(build, 'stills'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    for (const [i, label] of times.entries()) {
      const [id, plus] = label.split('+'), line = timeline.lines.find(l => l.id === id), t = line ? line.start + Number(plus || 0) : Number(id);
      if (Number.isNaN(t)) throw new Error('No narration line ' + id);
      fs.writeFileSync(path.join(out, String(i).padStart(2, '0') + '.jpg'), Buffer.from(await page.run(`lastSig = null; frame(${t}, .9)`), 'base64'));
    }
    await page.close(); return;
  }
  const frames = Math.round(timeline.total * FPS), size = Math.ceil(frames / WORKERS), began = Date.now(); let drawn = 0;
  const parts = await Promise.all([...Array(WORKERS)].map(async (_, w) => {
    const file = path.join(build, `part${w}.mp4`), page = await openLesson(lesson, timeline);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-',
      '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-crf', '17', '-threads', '1', '-video_track_timescale', '15360', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const ended = new Promise(r => ff.on('close', r)); let last;
    for (let i = w * size; i < Math.min(frames, (w + 1) * size); i++) {
      const data = await page.run(`frame(${i / FPS}, .95)`);
      if (data) { last = Buffer.from(data, 'base64'); drawn++; }
      if (!ff.stdin.write(last)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); const code = await ended; await page.close();
    if (code) throw new Error('ffmpeg failed'); return file;
  }));
  const list = path.join(build, 'parts.txt'); fs.writeFileSync(list, parts.map(f => `file '${path.basename(f)}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(build, 'picture.mp4')]);
  parts.forEach(f => fs.unlinkSync(f)); fs.unlinkSync(list);
  console.log(`${frames} frames, ${drawn} different, ${Math.round((Date.now() - began) / 1000)} s`);
})().catch(e => { console.error(e.message); process.exit(1); });
