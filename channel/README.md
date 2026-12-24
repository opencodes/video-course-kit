# Your channel's files

Git ignores everything here except this page and the two examples, so your logo, voice and settings are not shared when you push.

| File | What it is |
| --- | --- |
| `channel.json` | Name, links, language and colors. Copy `channel.example.json`, or let Claude fill it in. |
| Logo | PNG with a transparent background, readable on a dark screen. Write its file name in `logo`. Without a logo, the channel name is shown. |
| `voice.wav` | A short sample of the voice for every video. Make one with `python tools/kit.py voice-options`. Use only a generated voice, your own voice, or a voice whose owner said yes. |
| `opener.mp4` | Optional intro with sound, played before every lesson. |
| `pronunciation.json` | Optional corrections. `spoken` changes what the voice reads, `shown` changes what the captions show. See `pronunciation.example.json`. |

`languageCode` is the two-letter code for the voice check, such as `hi` or `en`.
