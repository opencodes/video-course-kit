"""Build the timeline, the sound track, the captions and the finished video.

Usage:
  python mix.py timeline LESSON_DIR [--draft]   after voice.py; --draft guesses the length of missing lines
  python mix.py finish LESSON_DIR OUTPUT.mp4    after render.js; also writes OUTPUT.srt
"""
import json
import math
import os
import subprocess
import sys
import wave
from array import array
from pathlib import Path

RATE = 48000
TITLE = 3.0   # seconds of the lesson title card
TAIL = 1.5    # seconds after the last word
CHANNEL = Path(os.environ.get("KIT_CHANNEL", Path(__file__).resolve().parent.parent / "channel"))
FILM = CHANNEL / "opener.mp4"  # optional intro with sound, played before every lesson
OPENER = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(FILM)],
                              check=True, capture_output=True, text=True).stdout) if FILM.exists() else 0.0


def length(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


def load(path):
    with wave.open(str(path)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (RATE, 1, 2), f"{path} must be 48 kHz mono 16-bit"
        return [x / 32768 for x in array("h", w.readframes(w.getnframes()))]


def note(midi, seconds, fall):
    w = 2 * math.pi * 440 * 2 ** ((midi - 69) / 12) / RATE
    return [(math.sin(w * i) + .3 * math.sin(2 * w * i) * math.exp(-i / RATE * 14)) * math.exp(-i / RATE * fall) * min(1, i / RATE / .005)
            for i in range(int(RATE * seconds))]


def add(track, start, sound, gain):
    first = int(start * RATE)
    for i, x in enumerate(sound[:max(0, len(track) - first)], first):
        track[i] += x * gain


def timeline(lesson, draft):
    t, lines, scenes = TITLE, [], []
    for line in json.load(open(lesson / "narration.json", encoding="utf-8")):
        wav = lesson / "voice" / f"{line['id']}.wav"
        if wav.exists():
            seconds = length(wav)
        elif draft:
            seconds = len(line["say"]) / 15
        else:
            sys.exit(f"Missing voice line {line['id']}. Run voice.py first.")
        if not scenes or scenes[-1]["n"] != line["scene"]:
            if scenes:
                scenes[-1]["end"] = t
            scenes.append({"n": line["scene"], "start": t})
            t += 0.5
        lines.append({**line, "start": round(t, 3), "end": round(t + seconds, 3)})
        t += seconds + line["pause"]
    total = round(t - lines[-1]["pause"] + TAIL, 3)
    scenes[-1]["end"] = total
    (lesson / "build").mkdir(exist_ok=True)
    data = {"titleSeconds": TITLE, "total": total, "scenes": scenes, "lines": lines}
    json.dump(data, open(lesson / "build/timeline.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{lesson.name}: {int((total + OPENER) // 60)}:{(total + OPENER) % 60:04.1f}")
    for s in scenes:
        print(f"  Scene {s['n']}: {s['start']:.1f} to {s['end']:.1f}")


def clock(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def captions(lines, path):
    """Two short rows at most per caption; long lines are shown in parts."""
    out = []
    for line in lines:
        words, parts, now = line["caption"].split(), [], ""
        for word in words:
            now = f"{now} {word}".strip()
            if len(now) > 72 or (len(now) > 30 and word[-1] in "।?!"):
                parts.append(now)
                now = ""
        if now and parts and len(now) < 14:
            parts[-1] += " " + now
        elif now:
            parts.append(now)
        length, start = sum(map(len, parts)), line["start"] + OPENER
        for part in parts:
            end = start + (line["end"] - line["start"]) * len(part) / length
            out.append(f"{len(out) + 1}\n{clock(start)} --> {clock(end)}\n{part}\n")
            start = end
    path.write_text("\n".join(out), encoding="utf-8")


def finish(lesson, output):
    data = json.load(open(lesson / "build/timeline.json", encoding="utf-8"))
    track = array("d", bytes(8 * (int(data["total"] * RATE) + 1)))
    tick, chime = note(76, .25, 22), note(81, .5, 9)
    for line in data["lines"]:
        audio = load(lesson / "voice" / f"{line['id']}.wav")
        for i in range(480):  # soft edges
            audio[i] *= i / 480
        for i in range(1920):
            audio[-1 - i] *= i / 1920
        speech = [x * x for x in audio if abs(x) > .02]
        add(track, line["start"], audio, .12 / math.sqrt(sum(speech) / len(speech)))
        if line["pause"] >= 3:  # countdown ticks
            for i in range(int(line["pause"])):
                add(track, line["end"] + i, tick, .05)
    for i, m in enumerate([57, 64, 69, 72, 76]):  # title card chord
        add(track, .1 + i * .11, note(m, 2.6, 1.8), .05)
    for scene in data["scenes"][1:]:
        add(track, scene["start"], chime, .022)
    for i, m in enumerate([57, 64, 69, 76]):
        add(track, data["lines"][-1]["end"] + .1 + i * .06, note(m, 1.4, 2.6), .045)
    with wave.open(str(lesson / "build/sound.wav"), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(RATE)
        w.writeframes(array("h", (int(max(-.98, min(.98, x)) * 32767) for x in track)).tobytes())
    # The opener keeps its own level; the lesson is set to about -16 LUFS.
    sound = ("highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160,loudnorm=I=-16:TP=-1.5:LRA=9,"
             "aresample=48000,aformat=channel_layouts=stereo")
    files = ["-i", str(lesson / "build/picture.mp4"), "-i", str(lesson / "build/sound.wav")]
    if OPENER:
        files += ["-i", str(FILM)]
        graph = (f"[1:a]{sound}[b];[2:a]aresample=48000,aformat=channel_layouts=stereo[a];[0:v]setsar=1[v1];"
                 "[2:v]scale=1920:1080,fps=30,format=yuv420p,setsar=1[v0];[v0][a][v1][b]concat=n=2:v=1:a=1[v][s]")
    else:
        graph = f"[0:v]setsar=1[v];[1:a]{sound}[s]"
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *files, "-filter_complex", graph,
                    "-map", "[v]", "-map", "[s]", "-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", "19", "-r", "30",
                    "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(output)], check=True)
    captions(data["lines"], output.with_suffix(".srt"))
    print("Wrote", output)


if __name__ == "__main__":
    lesson = Path(sys.argv[2])
    timeline(lesson, "--draft" in sys.argv) if sys.argv[1] == "timeline" else finish(lesson, Path(sys.argv[3]))
