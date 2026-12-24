"""Listen to the recorded lines with speech recognition and flag suspicious ones.

Usage: python check_voice.py LESSON_DIR [ids...]

Speech recognition writes English words in either script, so both texts are
reduced to rough consonant sounds before they are compared. A low score means
"read this line by eye", not always "wrong". Results go to voice/check.json.
"""
import difflib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
from faster_whisper import WhisperModel

from narration import digits, octet, words

SOUNDS = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहंँ",
                  "k k g g n c c j j n t t d d n t t d d n p f b b m y r l v s s s h n n".split()))
LATIN = [("tion", "sn"), ("sh", "s"), ("ch", "c"), ("ph", "f"), ("th", "t"), ("ck", "k"), ("qu", "kv"), ("x", "ks"),
         ("ce", "s"), ("ci", "s"), ("c", "k"), ("q", "k"), ("z", "j"), ("w", "v"), ("ge", "j")]
NUMBERS = {"200": "two hundred", "201": "two oh one", "204": "two oh four", "301": "three oh one", "304": "three oh four",
           "400": "four hundred", "401": "four oh one", "403": "four oh three", "404": "four oh four", "429": "four twenty nine",
           "500": "five hundred", "502": "five oh two", "503": "five oh three", "250": "two hundred fifty", "150": "one hundred fifty",
           "100": "one hundred", "50": "fifty", "48": "forty eight", "12": "twelve", "10": "ten", "20": "twenty", "99": "ninety nine",
           "274": "two hundred seventy four", "571": "five hundred seventy one", "1": "one", "2": "two", "3": "three", "4": "four"}


def sounds(text, say=lambda n: NUMBERS.get(n, n)):
    text = re.sub(r"\d+", lambda m: f" {say(m[0])} ", text.lower().replace("percent", "%").replace("%", " percent "))
    text = re.sub(r"(?<=[a-z0-9])\.(?=\s*[a-z0-9])", " dot ", text)
    for a, b in LATIN:
        text = text.replace(a, b)
    text = "".join(SOUNDS.get(ch, ch) for ch in text)
    text = re.sub(r"[^a-z]|[aeiouhy]", "", text)
    return re.sub(r"(.)\1+", r"\1", text)


HINDI = {w: str(i) for i, w in enumerate("शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस".split())}
HINDI.update({"पाँच": "5", "पाच": "5", "छे": "6", "छः": "6", "छ": "6", "चौबीस": "24", "छब्बीस": "26", "चालीस": "40", "पचास": "50", "इक्यावन": "51", "तिरसठ": "63"})


def digit_sounds(text):
    """The same comparison with every number as digits, for lines where recognition writes चौबीस or "slash twenty-four" as 24."""
    text = digits(text.lower().replace("-", " ") if re.search(r"\d-\d", text) else text.lower())
    text = " ".join(HINDI.get(w.strip("।,.?!"), w) for w in text.split())
    text = re.sub(r"स्लैश|स्लेश|डॉट|\b(?:slash|dot)\b", " ", text)
    text = re.sub(r"\d", lambda m: "bcdfghjklm"[int(m[0])] + "w", text)
    return sounds(text.replace(".", " "))


def load(wav):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def main():
    lesson, only = Path(sys.argv[1]), set(sys.argv[2:])
    model = WhisperModel(os.environ.get("ASR_MODEL", "turbo"), device="cpu", compute_type="int8")
    path = lesson / "voice/check.json"
    results = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    for line in json.load(open(lesson / "narration.json", encoding="utf-8")):
        wav = lesson / "voice" / f"{line['id']}.wav"
        if (only and line["id"] not in only) or not wav.exists():
            continue
        if not only and results.get(line["id"], {}).get("made") == wav.stat().st_mtime:
            continue
        parts, info = model.transcribe(load(wav), language=os.environ.get("KIT_LANGUAGE", "hi"), beam_size=2)
        heard = " ".join(p.text.strip() for p in parts)
        said = sounds(line["say"])  # digits can be read in several ways, so the closest reading counts
        score = max(difflib.SequenceMatcher(None, said, sounds(heard, way), autojunk=False).ratio()
                    for way in (lambda n: NUMBERS.get(n, n), words, octet, lambda n: " ".join(words(d) for d in n)))
        score = max(score, difflib.SequenceMatcher(None, digit_sounds(line["say"]), digit_sounds(heard), autojunk=False).ratio())
        pace = len(line["say"]) / info.duration
        bad = score < .93 or not (4 if score >= .97 else 9) < pace < 21  # letters such as DHCP are slow to say
        results[line["id"]] = {"flag": bad, "score": round(score, 2), "pace": round(pace, 1), "heard": heard, "made": wav.stat().st_mtime}
        flag = "  <-- CHECK" if bad else ""
        print(f"{line['id']} {score:.2f} {pace:.1f} chars/s{flag}\n   said  {line['say']}\n   heard {heard}", flush=True)
        path.write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
