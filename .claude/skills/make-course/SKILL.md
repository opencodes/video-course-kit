---
name: make-course
description: Create a complete video course for the user's own YouTube channel, from research to finished videos, thumbnails and upload. Asks the setup questions one at a time first. Use when the user says "new course", "make a course", "create a video course", "continue the course" or types /make-course.
---

# Make a video course

Create a complete video course for my YouTube channel, from research to finished videos. "I" and "my" mean the user; "you" means Claude.

## First: is the kit in this folder?

If `tools/kit.py` exists in the current folder, go to the next section. If not, the kit was installed as a plugin and this folder has no copy of it yet. Ask me which folder to use for my channel and my courses (usual: `video-course-kit` in the current folder), then run:

`python "${CLAUDE_PLUGIN_ROOT}/tools/kit.py" start "FOLDER"`

It copies the tools and examples and never overwrites a file that is already there. Do all further work inside that folder: every path below starts there.

## Then: is a course already started?

If `courses/*/progress.md` exists, show me those courses with their state and ask whether to continue one or start a new one. To continue, read its `choices.md` and `progress.md` and go on from the first unfinished step.

## How to ask

- Ask **one question per message**, then stop and wait for my answer. Never send the whole list at once, unless I ask for it.
- Start each one with its number, such as "Question 3 of 17", and show the usual choice. Offer 2 to 4 short lettered options that fit the topic, mark the usual one, and say which one you suggest and why, so I can answer with one letter.
- Begin the next message with my last answer in one short line, so I can correct it.
- Skip any question I have already answered, including inside another answer.
- "usual" takes the usual choice for that question. "usual for the rest" takes it for all remaining questions, but still ask any that has no usual choice.
- Save each answer when I give it, so nothing is lost if we stop.
- If an answer needs a detail, such as days and time for a schedule, ask that next as a second part of the same question.
- Let earlier answers change later ones. If I say no to something, don't offer it again.
- If I ask for something else in between, do that first, then ask the open question again.

## Channel setup, only if `channel/channel.json` is missing

Ask these one by one too, then write `channel/channel.json` in the format of `channel/channel.example.json`:

1. What is your channel's name and its YouTube link?
2. Do you have a logo file? (usual: no logo, the channel name is shown)
3. Do you have a website or social pages for the courses? (usual: none)
4. Which language do your viewers speak? (usual: Hindi with English technical terms)
5. Which voice? (usual: a new generated voice that you make from my description; the other choice is a recording of my own voice)

Then run `python tools/kit.py doctor`. Tell me what is missing, what you want to install and how large it is, and install it after I say yes. For a generated voice, run `voice-options`, let me listen to the three files and copy the one I choose to `channel/voice.wav`. Never use another person's voice without their permission.

## Course questions

1. What is the topic?
2. Who is it for, and what do they already know? (usual: beginners)
3. What is the goal: an exam (name and code), a job skill or a project?
4. Is there anything that must be covered or left out? Is there a PDF, link or playlist to follow? (usual: nothing special, follow the official sources)
5. How many videos? (usual: you decide from the research)
6. How long is each video? (usual: 3 to 6 minutes, never more than 10; suggest 6 to 10 for design cases)
7. Which language? (usual: the channel's language)
8. Which voice? (usual: the channel's voice)
9. What should the pictures be? (usual: technical diagrams, graphs, code and terminals, no presenter)
10. Which colors? (usual: a color theme you choose for this topic)
11. Should the videos show real demos, or explain concepts only? For demos, which software, accounts or devices can I give you? (usual: demos with free tools only; for a design or theory topic suggest concepts only)
12. I always see the course outline before any video is made. Should I also approve one sample video before you make the rest? (usual: yes, once)
13. When should the videos go public: when I say "publish", as soon as they are ready, or on a schedule with days and a time? (usual: private until I say "publish")
14. Should you also write a website page and social posts? (usual: yes if I have them, and show me the texts first)
15. What is the course name? (usual: you suggest one)
16. Where should the video work run: the voice and the pictures on this PC, the voice in the cloud and the pictures here, or all in the cloud? May you install free tools here, and work while I use the PC? (usual: pictures here, also while I use it; ask before each installation and say how large it is)
17. Is there a date the course must be ready by? (usual: no fixed date)

After the last answer, save **every** question and answer in a table in `courses/<course-name>/choices.md`, show me my choices in a short list and start the research. Don't ask again about anything on this list. My answers win over the steps below.

## Then read these

- `STYLE.md` and the picture `example/style-gallery/gallery.jpg`: every video follows this illustration style.
- `tools/HOWTO.md` and the lesson in `example/V00-http-status/`.
- Keep everything for this course in `courses/<course-name>/`: `choices.md`, `progress.md`, `plan.md`, `sources.md`, `course.json`, `videos/`, `finished/` and `youtube/`. Don't change other courses.

## Step 1. Research

- Search the web for the current official sources: exam topics, documentation, standards, latest versions. Save the links and dates in `sources.md`.
- Look at the best existing courses and playlists on this topic. Note what they cover, what learners ask, and what they miss. Don't copy their wording or pictures.
- List everything a learner must be able to do by the end.

## Step 2. Topics, videos and playlist

- Group the topics into chapters in learning order, with a practice video at the end of each chapter and one final review.
- Slice each chapter into videos. One video answers one question. Give each a number, title, the question it answers, its learning goal, main picture, demo and estimated length.
- Check that every goal or exam objective is covered by a video, and check the facts against the sources.
- Write the playlist title, description and order.
- Save this as `plan.md` and show it to me.
- **Stop here and wait for my yes to the outline.** Make no voice, picture or video before that. If I ask for changes, change the outline and show it again.

## Step 3. Sample

- Start only after I approved the outline.
- If I asked for a new voice, let me choose from a few versions first.
- Choose the color theme, if I left it to you, and make one complete sample video.
- Show me the sample and ask me once to approve it. Don't make the other videos before I say yes. If I answered that no sample approval is needed, check it yourself and go on.

## Step 4. Make all the videos

- Make every video without asking again. Record one voice at a time; write the next script and pictures meanwhile.
- Script: use the language, voice and length I chose. Open with the problem, show the whole idea in one picture, explain it piece by piece, show a real example, then ask one question with a 5-second pause, give the answer, three points to remember and the next video.
- About 550 to 700 spoken words for 3 to 6 minutes, and about 1,000 to 1,600 for 6 to 10 minutes. No spoken line under about 20 characters, because the voice adds sounds to short lines. Change which quiz letter is correct from video to video.
- For a concept or design course: no coding lessons. Explain each idea in detail with architecture diagrams, flows and trade-offs, say why each choice was made and what else was possible, and mark sample results "Example".
- Use an analogy only where an idea really needs one, unless I asked for more.
- Run every program and command you show, and save its real output. If something can't be run, write "Example" on the screen. Graphs use only measured, calculated or cited numbers.
- Draw every screen in the style of `STYLE.md`, and use its check list for each scene.
- Text must be readable on a phone, and nothing may touch the edge of its box. Never change the logo.
- Check each video: voice check, line endings, and pictures from every scene. Keep the source files in the lesson folder, and the finished MP4 and SRT in `finished/`.
- Keep each video's state in `progress.md`, so that work can continue from there if it stops.

## Step 5. YouTube

- Prepare titles, descriptions with chapter times, tags and thumbnails in one matching style.
- Use the channel in `channel/channel.json`, and check that it is the selected one before you upload. I sign in myself. When a file has to be picked, open the upload window and I will select the files; you do the rest.
- Upload as private, put the videos in a playlist in order, and declare the AI-made voice. Publish as I answered in question 13. For a schedule, show me the full list of dates once before you set it.

## Step 6. Website and social pages

- If I said yes in question 14: after publishing, add the course and its lessons to my website, if you can reach it, and draft one post for each social page in `channel.json`. Show me the posts before you publish them.

## Throughout

- Make small decisions yourself and tell me what you chose. After the first questions, come back to me only for the approvals I chose, or if something new needs money, a password, an account, a file picked by me, or a change of goal.
- Use free tools. I type all passwords myself.
- Tell me honestly what was not tested or checked.
- Save decisions in `choices.md`, and finish with `summary.md`: links, chapters, where the files are, what is still open and how to resume.
