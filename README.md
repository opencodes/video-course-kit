# Learnatica

Learnatica is a video course planner. Plan a complete course with Claude, and get everything you need to record it: a researched outline, a script and a storyboard for each video, and the texts for YouTube.

The plugin holds one skill, `plan-video-course`. It writes text only. It makes no voice, audio, picture or video, runs no programs and uploads nothing. You record and publish the videos yourself.

## What you get

1. **Your choices.** Claude asks up to 13 short questions, one at a time, each with a suggested answer. Say "usual for the rest" to skip ahead.
2. **An outline.** Chapters and videos in learning order. Each video answers one question. Claude searches for current official sources and lists them, and waits for your yes before it writes scripts.
3. **One sample script,** so you can correct the style before the rest is written.
4. **A script and a storyboard for each video,** with a problem, one main picture, a real example, a quiz question and three points to remember.
5. **YouTube texts:** titles, descriptions, tags, thumbnail ideas, and the playlist text and order.

## Example requests

- "Plan a course of 12 short videos about Git for beginners, in simple English."
- "Make a video course outline for the CCNA exam, with Hindi scripts and English technical terms."
- "Write the script and storyboard for video 3 of my course about home budgeting."
- "Write titles, descriptions and thumbnail ideas for these five videos."

## See finished courses

Learnatica is also a free teaching channel. These two courses show what a finished course with an outline, scripts and storyboards can look like. Their voice and videos were made with other tools. This plugin writes the plan and the texts only.

- [Design AI Agents That Work](https://www.youtube.com/playlist?list=PLMxqlcPNRgt8): 32 videos in English, with a [course page](https://learnatica.com/ai-agents/)
- [CCNA Automation](https://www.youtube.com/playlist?list=PLc5uT0Tw6KMY): 64 videos in Hindi with English technical terms

Learnatica online: [website](https://learnatica.com), [YouTube](https://www.youtube.com/@Learnatica), [LinkedIn](https://www.linkedin.com/company/learnatica/), [Facebook](https://www.facebook.com/learnatica), [Instagram](https://www.instagram.com/learnatica.ai/), [X](https://x.com/learnatica)

## Your data

The plugin has no server and collects nothing. Claude searches the web for sources, if web search is available. If Claude can write files where you use it, it saves the plan and the scripts in a folder that you choose. Otherwise they stay in the conversation.

## If something goes wrong

- **Claude does not ask the questions:** ask for it by name, for example "use the plan-video-course skill".
- **The sources are old or missing:** switch on web search, or paste the links or text you want Claude to follow.
- **A long course stops part of the way:** say "continue the course" and name the last finished video.
- **Anything else:** open an issue at https://github.com/opencodes/video-course-kit/issues

## About this repository

The `main` branch holds only Learnatica. The video course kit that was here before is a separate project and is now on the [full-kit branch](https://github.com/opencodes/video-course-kit/tree/full-kit). It is not part of this plugin, and the plugin does not use it.

## License

MIT, see `LICENSE`. The Learnatica name and logo, including `.claude-plugin/icon.png`, are not covered by it.
