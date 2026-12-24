# Illustration style

`example/style-gallery/gallery.jpg` shows every ready-made drawing. Look at it before you draw a lesson, and copy scenes from its `lesson.js`.

## The look

- Dark background, flat panels with rounded corners and one thick outline, simple line icons. No photos, 3D, shadows, clip art or presenter.
- One screen has one title, one main picture and few words. The narration explains; the screen shows.
- Leave empty space. If a screen needs small text, split it into two screens.
- Montserrat for text, Red Hat Mono for code, commands, addresses and log lines.

## What the colors mean

Keep the meaning the same in every video, also when the course has its own theme.

| Color name | Meaning |
| --- | --- |
| `amber` | The one thing being explained now, and moving packets |
| `teal` | Main accent: active parts, systems, tools |
| `blue` | The person or program that asks, and requests |
| `green` / `red` | Success / failure, always with a word, tick or cross |
| `line`, `mute` | Not reached yet, small notes |

## How pictures move

- Build one picture piece by piece, each part when the voice says its word: `e('3.2', 'word')`. Don't show a finished picture and talk over it.
- Everything else fades to about 30% while one part is explained.
- Follow one thing through the picture, such as one request, with `fly`.
- Things fade, slide a little or grow. Nothing bounces, spins or blinks.
- Two pictures never overlap: use `was(k)` for the old one and `will(k)` for the new one.
- In a longer sequence, show the place with `steps` at the bottom of the screen.

## Which picture for which idea

| To explain | Draw | Helper |
| --- | --- | --- |
| A new or difficult idea | Something from daily life beside the technical part, with the note "only a comparison" | `card`, `icon` |
| How parts work together | Icons and boxes on one line, with a moving packet | `icon`, `node`, `fly` |
| What is built on what | A stack of layers | `layer` |
| Who talks to whom, and when | A sequence diagram | `lifelines`, `call`, `frameBox` |
| Good and bad sides | The picture on the left, ticks and crosses on the right | `point` |
| Differences | A small table, or two or three cards | `table`, `card`, `row` |
| Numbers | A bar or line graph with the important bar in amber and the source at the bottom | `bars`, `axes`, `curve` |
| Code | One lit line at a time, then the real output below | `codePanel`, `glow`, `terminal` |
| The main message | One sentence at the bottom | `foot` |

If a subject needs an icon that is missing, add it to `ICONS` in `tools/draw.js` in the same line style, about 110 pixels wide, and add it to the gallery.

## Check every screen

- Can it be read on a phone? Teaching text is 28 px or larger.
- Does anything touch or cross the edge of its box, or the logo?
- Is only one thing amber?
- Is a drawing marked "Illustration", a comparison marked as one, and a real result marked with its source?
