# Video course kit

Make a complete video course for your own YouTube channel with Claude Code: research, plan, scripts, narration, diagrams, finished videos, thumbnails and upload texts. Claude asks a few questions, one at a time, and then does the work.

## What you need

| | |
| --- | --- |
| Computer | Windows, macOS or Linux, with about 15 GB of free disk space |
| Graphics card | An NVIDIA card with 8 GB of memory or more is best for the voice. Without one the voice is recorded on the processor, which is much slower. |
| Programs | [Claude Code](https://claude.com/claude-code), [Python](https://www.python.org/downloads/) 3.10 or newer, [Node.js](https://nodejs.org/) 22 or newer, [ffmpeg](https://ffmpeg.org/download.html), and Chrome or Edge |

## Start

**As a plugin.** Type these in Claude Code:

```
/plugin marketplace add opencodes/video-course-kit#full-kit
/plugin install video-course-kit@opencodes-video-course-kit
```

Then type `/video-course-kit:make-course` in any folder. Claude copies the kit into a folder you choose, because your channel and courses are kept there.

**Without the plugin.** Clone the `full-kit` branch, open its folder in Claude Code and type `/make-course`:

```
git clone -b full-kit https://github.com/opencodes/video-course-kit.git
```

Then answer the questions. The first time, Claude also asks about your channel: name, links, logo and voice.

Say "usual" to take the suggested answer, or "usual for the rest". To continue a course another day, open the same folder and say "continue the course".

You can check your computer first:

```
python tools/kit.py doctor
```

## Folders

| Folder | What it holds |
| --- | --- |
| `.claude/skills/make-course/` | The instructions Claude follows |
| `channel/` | Your logo, voice and settings. Git ignores them. |
| `courses/` | Your courses. Git ignores them, see `.gitignore`. |
| `tools/` | The video tools; `HOWTO.md` explains each step |
| `STYLE.md` | The illustration style: look, colors, movement and which picture to use |
| `example/` | A short example lesson, and a gallery of every ready-made drawing |

## Good to know

- The pictures, video and thumbnails were tested on Windows. Installing the voice tools and recording with them (`setup`, `voice-options`, `build`) has not been tested on Windows or macOS yet, so make one short sample first.
- Use only a generated voice, your own voice, or a voice whose owner said yes. The voice model may not be used for impersonation, fraud or disinformation, and its makers ask you to label AI-made audio. YouTube has a setting for this at upload.
- Claude never types your passwords. You sign in to YouTube yourself.
- Nothing is made public until you say "publish", unless you choose otherwise.
- The voice is [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) (Apache 2.0). The fonts are Montserrat, Poppins and Red Hat Mono (SIL Open Font License, see `tools/fonts/FONTS.md`).

## License

The kit is under the MIT License, see `LICENSE`. The fonts in `tools/fonts/` keep their own license, the SIL Open Font License 1.1.
