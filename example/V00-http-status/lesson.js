// V00: what does 404 mean? The two replies come from demo.py, see results.txt.
window.LESSON = {
  id: 'V00', title: 'What does 404 mean?', topic: '', next: 'where a 500 error comes from',
  scenes: {
    1() {
      heading('The page did not open');
      terminal(90, 260, 1740, 300, [{ t: 'GET /missing.html', cmd: 1, k: p('1.1', 0, 1.6) }, { t: '404 File not found', k: e('1.1', '404', .3), col: C.red }], { size: 46, prompt: '' });
      fade(e('1.1', 'क्या', .5), () => T('Is the server down?', 90, 700, 54, C.ice, { w: 800 }));
      fade(e('1.1', 'Server ने', .5), () => T('No. This is the server’s answer.', 90, 790, 54, C.amber, { w: 800 }));
      tag('Real reply from demo.py');
    },
    2() {
      heading('Every request gets a status code');
      card(90, 320, 420, 380); T('Browser', 300, 530, 54, C.ice, { w: 800, al: 'center' });
      card(1410, 320, 420, 380, C.teal); T('Server', 1620, 530, 54, C.ice, { w: 800, al: 'center' });
      const ask = e('2.1', 0, 1.2), good = e('2.2', '200', .8), bad = e('2.2', '404', .8);
      arrow(540, 390, 1380, 390, C.blue, 8, ask); fade(ask, () => T('GET /index.html', 960, 360, 38, C.blue, { f: M, w: 600, al: 'center' }));
      arrow(1380, 530, 540, 530, C.green, 8, good); fade(good, () => T('200  found', 960, 500, 42, C.green, { w: 800, al: 'center' }));
      arrow(1380, 670, 540, 670, C.red, 8, bad); fade(bad, () => T('404  not found', 960, 640, 42, C.red, { w: 800, al: 'center' }));
    },
    3() {
      heading('Same server, two addresses');
      terminal(90, 240, 1740, 420, [{ t: 'python demo.py', cmd: 1, k: p('3.1', 0, 1.5) },
        { t: 'GET /index.html -> 200 OK', k: e('3.1', '200', .3), col: C.green },
        { t: 'GET /missing.html -> 404 File not found', k: e('3.2', '404', .3), col: C.red }], { size: 46, label: 'Real output' });
      fade(e('3.2', 'दोनों', .5), () => T('The server worked both times. Only the address changed.', 90, 790, 50, C.amber, { w: 800 }));
      tag('Output of demo.py, a small web server on this computer');
    },
    4() {
      questionScene({ ask: 'The browser shows 404. What do you check first?', options: ['Is the server switched on?', 'Is my internet working?', 'Is the address correct?'], right: 2,
        why: ['It answered, so it is on', 'The answer reached you', '404 means: nothing at this address'] },
      [['A status code is an answer', 'The server received your request', 'पहली'], ['200 means found', 'The page is in the reply', 'दूसरी'], ['404 means check the address', 'The server has nothing there', 'तीसरी']],
      { ask: '4.1', options: '4.2', answer: '4.3', recap: '4.4', next: '4.5' });
    },
  },
};
