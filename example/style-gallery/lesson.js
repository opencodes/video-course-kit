// Every ready-made drawing from tools/draw.js. Copy a scene from here when you write a new lesson.
const CODE = ['total = 0', 'for price in [40, 60, 25]:', '    total += price', 'print(total)'];
window.LESSON = {
  id: 'V00', title: 'Style gallery', topic: '', next: '',
  scenes: {
    1() {
      heading('Icons');
      Object.keys(ICONS).forEach((s, i) => icon(s, 200 + i % 6 * 304, 280 + Math.floor(i / 6) * 260, { label: s, col: [C.teal, C.blue][Math.floor(i / 6) % 2], k: pt(at('1.1') + i * .08, .4) }));
    },
    2() {
      heading('Follow one request');
      const k = p('2.1', .15, 2), hot = span(at('2.1', .45), at('2.1', .99));
      ln(290, 440, 1630, 440, C.line, 6);
      icon('user', 220, 440, { s: 1.3, col: C.blue, label: 'You', sub: 'ask a question' });
      node(760, 440, 340, 190, 'Agent', 'decides what to do', mix(C.teal, C.amber, hot));
      icon('tool', 1230, 440, { s: 1.3, label: 'Tool', sub: 'does the work' }); icon('database', 1700, 440, { s: 1.3, label: 'Data' });
      fly(k * .75, 320, 440, 1600, 440, C.amber, 1.3);
      pill('one highlight at a time', 760, 680, C.amber, hot);
      steps(['Ask', 'Decide', 'Act', 'Answer'], 1); tag('Illustration');
    },
    3() {
      heading('Build the picture, then list the points');
      layer(90, 760, 820, 120, 'Hardware', C.mute, e('3.1')); layer(90, 628, 820, 120, 'Operating system', C.blue, e('3.1', .1)); [0, 1, 2].forEach(i => layer(90 + i * 277, 440, 266, 176, 'App ' + (i + 1), C.teal, e('3.1', .2 + i * .08)));
      [['+', 'What is good about it'], ['+', 'A second good point'], ['-', 'What it costs'], ['.', 'Something to know']].forEach(([s, t], i) => point(s, t, 1010, 480 + i * 96, e('3.1', .45 + i * .1), 38));
      tag('Illustration');
    },
    4() {
      heading('Sequence diagram');
      lifelines(['Script', 'API'], [560, 1360], 230, 860, e('4.1')); call(560, 1360, 390, 'POST /login', '200 + token', p('4.1', .1, .6), p('4.1', .25, .6));
      frameBox(470, 520, 980, 260, 'loop', 'for each item', e('4.1', .45)); call(560, 1360, 640, 'GET /items/{id}', '200 + details', p('4.1', .55, .6), p('4.1', .7, .6));
      foot('Solid is a request, dashed is a reply', e('4.1', .8)); tag('Illustration');
    },
    5() {
      heading('Graphs');
      bars(170, 260, 700, 520, [['2', 4], ['3', 9], ['4', 16], ['5', 25]], 25, { ticks: 5, grow: i => e('5.1', i * .08), col: i => i === 3 ? C.amber : C.teal });
      const [X, Y] = axes(1070, 260, 700, 520, 5, 25, [0, 1, 2, 3, 4, 5], [0, 10, 20], 'number', 'square'); curve([...Array(51)].map((_, i) => [X(i / 10), Y((i / 10) ** 2)]), C.teal, p('5.1', .3, 1.6));
      fade(e('5.1', .8), () => { dot(X(3), Y(9), 12, C.amber); T('9', X(3) - 50, Y(9) - 16, 40, C.ice, { w: 800 }); }); tag('Calculated: the square of each number');
    },
    6() {
      heading('Code and terminal');
      codePanel(CODE, 90, 200, 1740, { file: 'total.py', size: 40, lh: 66, hl: glow([[1, ['6.1', .1], ['6.1', .45]], [2, ['6.1', .45], ['6.1', .99]]]), dim: 1 });
      terminal(90, 650, 1740, 230, [{ t: 'python total.py', cmd: 1, k: p('6.1', .5, 1) }, { t: '125', k: e('6.1', .85), col: C.green }], { size: 40, label: 'Real output' });
    },
    7() {
      heading('Table and rows');
      table(90, 210, [360, 420, 420], 100, [['', 'Script', 'Agent'], ['Path', 'fixed', 'decided each time'], ['Best for', 'known steps', 'open questions']], (r, i) => e('7.1', (r + i) * .08));
      ['First', 'Second', 'Third'].forEach((s, i) => row(1350, 210 + i * 170, 480, 146, s, 'one short line', [C.teal, C.blue, C.amber][i], e('7.1', .3 + i * .12)));
      foot('One sentence to take away', e('7.1', .7));
    },
    8() {
      heading('Start from everyday life');
      [['user', 'Guest', 'You'], ['chat', 'Waiter', 'API'], ['server', 'Kitchen', 'Server']].forEach(([s, a, b], i) => { const x = 330 + i * 630, k = e('8.1', .1 + i * .15); card(x - 230, 230, 460, 520, [C.blue, C.amber, C.teal][i], k); icon(s, x, 390, { s: 1.6, col: [C.blue, C.amber, C.teal][i], k }); fade(k, () => { center(a, x, 590, 50, C.ice, { w: 800 }); center('= ' + b, x, 670, 42, C.mute); }); if (i) arrow(x - 390, 490, x - 242, 490, C.mute, 7, k); });
      foot('The waiter takes the order, the kitchen cooks', e('8.1', .7)); tag('The restaurant is only a comparison');
    },
  },
};
