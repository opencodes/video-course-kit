"""Turn a lesson script (.md) into narration lines.

Usage: python narration.py V14-script.md narration.json

Every paragraph under a "## Scene N" heading is spoken, except the "On screen"
notes, code blocks and list items. Each spoken line gets the ID "scene.line",
for example 3.2, and lesson.js uses those IDs to time the pictures.
A paragraph such as **[5-second pause]** adds silence.
"""
import json
import math
import os
import re
import sys
from pathlib import Path

LANGUAGE = os.environ.get("KIT_LANGUAGE", "hi")

MAX = 210  # characters; longer paragraphs are split between sentences

HERE = Path(__file__).resolve().parent
CHANNEL = Path(os.environ.get("KIT_CHANNEL", HERE.parent / "channel"))


def extra(kind):
    """Your own corrections from channel/pronunciation.json: {"spoken": [[pattern, text], ...], "shown": [...]}"""
    path = CHANNEL / "pronunciation.json"
    return [tuple(x) for x in json.loads(path.read_text(encoding="utf-8")).get(kind, [])] if path.exists() else []


# How spoken words look in the captions. Number words become digits by themselves, see digits().
SHOWN = extra("shown") + [(r"PC (\d)", r"PC\1"), (r"V (\d\d)", r"V\1")]


def caption(text):
    text = digits(text) if LANGUAGE != "en" else text  # English scripts keep their own numbers
    for spoken, shown in SHOWN:
        text = re.sub(rf"(?<![\w-]){spoken}(?![\w-])", shown, text, flags=re.I)
    return text


UNIT = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen "
                                   "fifteen sixteen seventeen eighteen nineteen".split())}
TEN = {w: 10 * i for i, w in enumerate("- - twenty thirty forty fifty sixty seventy eighty ninety".split()) if i > 1}
ONE = "|".join([*UNIT, *TEN])
NUMBER = rf"(?:(?:{'|'.join(TEN)})-(?:{'|'.join(list(UNIT)[1:10])})|{ONE})"


def value(word):
    a, _, b = word.lower().partition("-")
    return TEN.get(a, UNIT.get(a, 0)) + UNIT.get(b, 0)


def digits(text):
    """English number words become digits: "one twenty-six" is 126, "four four three" is 443, "slash twenty-four" is /24."""
    def number(m):
        out = 0
        head, thousand, rest = m[0].partition(" thousand")
        if thousand:
            return str(value(head) * 1000 + (int(number(re.match(".*", rest.strip()))) if rest.strip() else 0))
        head, hundred, rest = m[0].partition(" hundred")
        if hundred:
            return str(value(head) * 100 + (value(rest.strip()) if rest.strip() else 0))
        return "".join(str(value(w)) for w in m[0].split())
    ones = "|".join(list(UNIT)[1:10])
    text = re.sub(rf"(?<![\w-])({ones})-oh-({ones})(?![\w-])", lambda m: f"{value(m[1])}0{value(m[2])}", text, flags=re.I)
    text = re.sub(rf"(?<![\w-])({ones})-((?:{'|'.join(TEN)})(?:-(?:{ones}))?)(?![\w-])", lambda m: f"{value(m[1])}{value(m[2])}", text, flags=re.I)
    text = re.sub(rf"(?<![\w-])({NUMBER})-\1(?![\w-])", lambda m: f"{value(m[1])}-{value(m[1])}", text, flags=re.I)
    text = re.sub(rf"(?<![\w-]){NUMBER}(?: (?:hundred|thousand|{NUMBER}))*(?![\w-])", number, text, flags=re.I)
    text = re.sub(r"(\d) point (\d)", r"\1.\2", text)
    text = re.sub(r"\bdot (?=\d)", ".", text)
    return re.sub(r"(\.\d+)? ?\bslash (?=\d)", lambda m: f"{m[1]}/" if m[1] else " /", text).strip()


# How the voice should read terms that it would otherwise get wrong.
SPOKEN = extra("spoken") + [
    (r"(^|\s)A:", r"\1ए:") if LANGUAGE == "hi" else (r"$^", ""),  # in Hindi the voice reads a lone "A" as "और"
    (r"application/json", "application slash JSON"), (r"text/html", "text slash HTML"),
    (r"\bMAC\b", "Mac"), (r"\bAAAA\b", "quad A"), (r"\bCNAME\b", "C name"), (r"\bA2A\b", "A two A"),
]


ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
        "seventeen eighteen nineteen").split()
TENS = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split()
STATUS = {200, 201, 202, 204, 301, 302, 304, 400, 401, 403, 404, 405, 409, 415, 422, 429, 500, 502, 503, 504}


def words(number):
    n = int(number)
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        rest = n % 100
        if n in STATUS and rest:
            return f"{ONES[n // 100]}{'-oh-' if rest < 10 else ' '}{words(rest)}"
        return f"{ONES[n // 100]} hundred" + (f" {words(rest)}" if rest else "")
    if n < 1000000:
        return f"{words(n // 1000)} thousand" + (f" {words(n % 1000)}" if n % 1000 else "")
    return " ".join(ONES[int(digit)] for digit in number)


def octet(number):
    """Parts of an IP address are said in the short way: 192 is "one ninety-two"."""
    n = int(number)
    if n < 100 or n > 999 or n % 100 == 0:
        return words(n)
    return f"{ONES[n // 100]} {'oh ' if n % 100 < 10 else ''}{words(n % 100)}"


def spoken(text):
    """Digits and symbols become words, because the voice reads them more reliably."""
    for shown, said in SPOKEN:
        text = re.sub(shown, said, text)
    text = re.sub(r"(?<=\d),(?=\d{3}(?!\d))", "", text)  # 1,240 is one number
    text = re.sub(r"\b(\d{1,2}):(\d\d)\b", lambda m: f"{words(m[1])} " + ("o'clock" if m[2] == "00" else ("oh " if m[2] < "10" else "") + words(m[2])), text)  # 2:50 is two fifty
    text = re.sub(r"\b(\d)xx\b", lambda m: f"{ONES[int(m[1])]} hundred series", text)
    text = re.sub(r"\b\d+(?:\.\d+)+\b", lambda m: " dot ".join(map(octet, m[0].split("."))), text)
    text = re.sub(r"(?<=[A-Za-z])-?(\d+)\b", lambda m: " " + words(m[1]), text)
    text = re.sub(r"\d+", lambda m: words(m[0]), text)
    return re.sub(r"(?<=\w)_(?=\w)", " ", text).replace("=", " equals ")


def split(paragraph):
    """Cut a long paragraph into parts of similar length, between sentences."""
    target = len(paragraph) / max(1, math.ceil(len(paragraph) / MAX))
    parts, line = [], ""
    for sentence in re.findall(r".+?[।?!.](?=\s|$)|.+$", paragraph):
        if line and len(line) + len(sentence) / 2 > target:
            parts.append(line.strip())
            line = ""
        line += sentence
    return parts + [line.strip()]


def read(path):
    text = open(path, encoding="utf-8").read()
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    lines = []
    for number, body in re.findall(r"^## Scene (\d+)[^\n]*\n(.*?)(?=^## |\Z)", text, flags=re.S | re.M):
        count = 0
        for paragraph in re.split(r"\n\s*\n", body):
            paragraph = " ".join(paragraph.split()).replace("\\", "")
            pause = re.match(r"\*\*\[(\d+)-second pause\]\*\*", paragraph)
            if pause and lines:
                lines[-1]["pause"] = float(pause[1])
                continue
            if not paragraph or paragraph.startswith(("**On screen", "- ", "|")):
                continue
            chunks = split(paragraph)
            for i, chunk in enumerate(chunks):
                count += 1
                gap = 0.25 if i < len(chunks) - 1 else 0.45
                lines.append({"id": f"{number}.{count}", "scene": int(number), "say": spoken(chunk),
                              "caption": caption(chunk), "pause": gap})
        if lines:
            lines[-1]["pause"] = max(lines[-1]["pause"], 1.0)
    return lines


if __name__ == "__main__":
    result = read(sys.argv[1])
    json.dump(result, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for line in result:
        print(line["id"], line["pause"], line["say"])
    print(len(result), "lines,", sum(len(x["say"].split()) for x in result), "words")
