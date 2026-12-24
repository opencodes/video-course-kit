# How to make a lesson video

Run every command from the kit folder. A lesson lives in `courses/<course>/videos/V01-short-name/`.

## Steps

| Step | Command | Result |
| --- | --- | --- |
| 1. Write the script | see "Script format" | `V01-script.md` in the lesson folder |
| 2. Run the demos | your own programs | Save the programs and their real output in the lesson folder |
| 3. Write the pictures | start from the closest finished `lesson.js` | `lesson.js` |
| 4. Try it without a voice | `python tools/kit.py draft LESSON` | Spoken lines, guessed timing and a check for wrong cues. Read the lines once. |
| 5. Look at the screens | `python tools/kit.py sheet LESSON 1.1+3 2.2+4 3.3` | `sheet.jpg`; look at every scene |
| 6. Build | `python tools/kit.py build LESSON OUTPUT.mp4` | MP4 and SRT. Lines that are already recorded are not recorded again. |
| 7. Read the voice check | the lines named at the end, also in `voice/check.json` | Reword a line, or run `python tools/kit.py voice LESSON --redo 3.2 --seed 7`, then build again |

Only one voice recording may run at a time. If all lines are recorded and only the pictures changed, `python tools/kit.py finish LESSON OUTPUT.mp4` is enough.

## Course file

`courses/<course>/course.json`: `{"name": "...", "label": "short text in the corner", "theme": {"teal": "#B48CFF"}}`

Theme colors, all as `#RRGGBB`: `ink` background, `deep` terminals, `panel` boxes, `line` borders, `teal` main accent, `amber` highlight, `ice` text, `mute` small text, `blue` requests, `green` success, `red` failure. The names stay the same when the colors change. `channel.json` can hold a `theme` for all courses.

## Script format

- `## Scene N: ...`, then a line that starts with `**On screen:**`, then the spoken paragraphs. Lists, tables and code blocks are not spoken. See `example/V00-http-status/V00-script.md`.
- For Hindi, write in Devanagari with English terms in Latin letters.
- Digits are fine. The voice gets words and the captions get digits. In languages other than Hindi and English, write numbers in the script as words, because the tool turns digits into English words.
- `**[5-second pause]**` adds a pause. After the question options, the countdown runs in that pause.
- Finish with one question, three options written `A: ... B: ... C: ...`, the answer, three points to remember and the next video.
- The voice speaks about 180 words a minute. 550 to 700 words give about 3.5 to 4.5 minutes.
- No spoken line under about 20 characters: the voice adds sounds to short lines.
- If a term is said wrong, add it to `channel/pronunciation.json`.

## Pictures

`lesson.js` sets `window.LESSON` with one function for each scene. Each function draws the whole 1920 x 1080 screen for the current moment. Timing comes from the narration, so nothing has to be moved by hand when a line changes length.

| Helper | Meaning |
| --- | --- |
| `e('3.2')` | Eases from 0 to 1 when line 3.2 starts |
| `e('3.2', 'body', .4)` | The same, when the word "body" is spoken, over 0.4 seconds. Use the caption's spelling. |
| `span(at('3.2'), at('3.3'))` | 1 between two moments, for highlights |
| `fade(k, () => {...})` | Draws something at strength k |
| `T`, `para`, `box`, `card`, `ln`, `arrow`, `dot`, `tick`, `cross`, `packet` | Text and shapes |
| `codePanel`, `terminal` | Code with lit lines, and terminal windows |
| `heading`, `tag` | Screen title, and the source note at the bottom |
| `icon`, `node`, `layer`, `table`, `bars`, `curve`, `call`, `fly`, `foot` and more | Ready-made drawings from `draw.js`; see `STYLE.md` and `example/style-gallery` |
| `questionScene` | The whole question, countdown, answer and recap scene |

## Rules

- Never change the logo. Keep the area right of x = 1540 above y = 140 clear for it.
- Teaching text is 28 px or larger; 32 or more is better. Only source notes are 24.
- Terminal output comes from a real run, or the screen says "Example". Say in the `tag` where numbers came from.
- No text may touch the edge of its box. Check this on the sheet.
- If `draft` or `build` reports a faint preview, make sure it does not show the quiz answer.

## Thumbnails

Write `courses/<course>/youtube/thumbs.json` (the format is at the top of `tools/thumbs.js`), then run `python tools/kit.py thumbs courses/<course>`. It says which texts became too small.
