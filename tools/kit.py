"""One command for every step. Run it from the kit folder.

  python tools/kit.py start FOLDER                    copy the kit into a new folder, when it is installed as a plugin
  python tools/kit.py doctor                          what is installed and what is missing
  python tools/kit.py setup                           install the voice and voice-check tools (about 9 GB)
  python tools/kit.py voice-options "DESCRIPTION"     make 3 generated voices to choose from
  python tools/kit.py draft LESSON                    spoken lines, guessed timing and a picture check, without a voice
  python tools/kit.py sheet LESSON 1.1+3 2.2 3.3      test pictures on one sheet: LESSON/sheet.jpg
  python tools/kit.py voice LESSON [--redo 3.2 --seed 7]
  python tools/kit.py build LESSON OUTPUT.mp4         everything, from the script to the MP4 and SRT
  python tools/kit.py thumbs COURSE [V01 ...]         YouTube thumbnails from COURSE/youtube/thumbs.json

A LESSON folder holds one script (*-script.md) and lesson.js.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
TOOLS = Path(__file__).resolve().parent
KIT = TOOLS.parent
CHANNEL = Path(os.environ.get("KIT_CHANNEL", KIT / "channel"))
RUNTIME = KIT / ".runtime"
PACKAGES = {"voice": ["torch", "torchaudio", "voxcpm==2.0.3", "soundfile", "numpy"], "check": ["faster-whisper", "numpy"]}


def env_python(name):
    return RUNTIME / name / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def settings():
    own = CHANNEL / "channel.json"
    return json.loads((own if own.exists() else CHANNEL / "channel.example.json").read_text(encoding="utf-8"))


def run(*command, **options):
    language = settings().get("languageCode", "hi")
    env = {**os.environ, "PYTHONUTF8": "1", "TQDM_DISABLE": "1", "KIT_LANGUAGE": language, "KIT_CHANNEL": str(CHANNEL),
           "HF_HOME": os.environ.get("HF_HOME", str(RUNTIME / "models"))}
    code = subprocess.run([str(x) for x in command], env=env, **options).returncode
    if code:
        sys.exit(code)


def tool(name, script, *args):
    python = env_python(name)
    if not python.exists():
        sys.exit("The voice tools are not installed. Run: python tools/kit.py setup")
    run(python, TOOLS / script, *args)


def narration(lesson):
    scripts = list(lesson.glob("*-script.md"))
    if len(scripts) != 1:
        sys.exit(f"{lesson} must hold exactly one *-script.md file")
    run(sys.executable, TOOLS / "narration.py", scripts[0], lesson / "narration.json")


def doctor():
    ok = True
    def line(good, name, note=""):
        print("OK     " if good else "MISSING", name, note)
        return good
    ok &= line(sys.version_info >= (3, 10), "Python 3.10 or newer", f"(this is {sys.version.split()[0]})")
    node = shutil.which("node")
    version = subprocess.run([node, "--version"], capture_output=True, text=True).stdout.strip() if node else ""
    ok &= line(bool(version) and int(version[1:].split(".")[0]) >= 22, "Node.js 22 or newer", version)
    ok &= line(bool(shutil.which("ffmpeg") and shutil.which("ffprobe")), "ffmpeg and ffprobe")
    if node:
        found = subprocess.run([node, "-e", "require(process.argv[1]).open('<p>').then(p=>p.close()).catch(e=>{console.error(e.message);process.exit(1)})", str(TOOLS / "page.js")], capture_output=True, text=True)
        ok &= line(found.returncode == 0, "Chrome or Edge", found.stderr.strip()[:200])
    ok &= line((CHANNEL / "channel.json").exists(), "channel/channel.json", "your channel's settings")
    ok &= line((CHANNEL / "voice.wav").exists(), "channel/voice.wav", "your channel's voice")
    ok &= line(env_python("voice").exists() and env_python("check").exists(), "Voice tools", "python tools/kit.py setup")
    gpu = shutil.which("nvidia-smi")
    print("Graphics card:", "NVIDIA found" if gpu else "no NVIDIA card found; the voice will be recorded on the processor, which is much slower")
    print("Free disk space:", shutil.disk_usage(KIT).free // 10**9, "GB")
    sys.exit(0 if ok else 1)


def start(folder):
    """Copy the kit into a new folder, without overwriting anything there."""
    folder = folder.resolve()
    if folder == KIT or KIT in folder.parents:
        sys.exit("Choose a folder outside the kit itself.")
    parts = [".claude/skills", "channel/README.md", "channel/channel.example.json", "channel/pronunciation.example.json",
             "courses/.gitkeep", "example", "tools", ".gitattributes", ".gitignore", "LICENSE", "README.md", "STYLE.md"]
    copied = kept = 0
    for part in parts:
        source = KIT / part
        for file in sorted(source.rglob("*")) if source.is_dir() else [source]:
            if not file.is_file() or "__pycache__" in file.parts:
                continue
            target = folder / file.relative_to(KIT)
            if target.exists():
                kept += 1
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(file, target)
            copied += 1
    print(f"The kit is in {folder}: {copied} files copied, {kept} already there and not changed.")


def setup():
    if shutil.disk_usage(KIT).free < 15 * 10**9:
        sys.exit("At least 15 GB of free disk space is needed.")
    for name, packages in PACKAGES.items():
        if not env_python(name).exists():
            run(sys.executable, "-m", "venv", RUNTIME / name)
        if name == "voice" and os.name == "nt" and shutil.which("nvidia-smi"):  # the usual Windows package has no graphics card support
            run(env_python(name), "-m", "pip", "install", "torch", "torchaudio", "--index-url", "https://download.pytorch.org/whl/cu128")
        run(env_python(name), "-m", "pip", "install", *packages)
    run(env_python("voice"), "-c", "import torch, voxcpm; print('Graphics card in use:', torch.cuda.is_available())")
    run(env_python("check"), "-c", "import faster_whisper")
    print("Ready. The voice model (about 5 GB) is downloaded the first time it is used.")


def build(lesson, output):
    narration(lesson)
    tool("voice", "voice.py", lesson)
    tool("check", "check_voice.py", lesson)
    for seed in (11, 21):  # two more tries for flagged lines
        tool("voice", "voice.py", lesson, "--flagged", "--seed", seed)
        tool("check", "check_voice.py", lesson)
    tool("check", "check_endings.py", lesson)
    finish(lesson, output)
    flagged = [k for k, r in json.loads((lesson / "voice/check.json").read_text(encoding="utf-8")).items() if r.get("flag")]
    print("Lines to read or reword before publishing:", ", ".join(flagged) if flagged else "none")


def finish(lesson, output):
    run(sys.executable, TOOLS / "mix.py", "timeline", lesson)
    run("node", TOOLS / "render.js", lesson, "check")
    run("node", TOOLS / "render.js", lesson, "video")
    run(sys.executable, TOOLS / "mix.py", "finish", lesson, output)


def sheet(lesson, times):
    run("node", TOOLS / "render.js", lesson, "stills", *times)
    folder = lesson / "build/stills"
    if len(times) == 1:
        shutil.copy(folder / "00.jpg", lesson / "sheet.jpg")
    else:
        rows = (len(times) + 1) // 2
        run("ffmpeg", "-y", "-loglevel", "error", "-i", folder / "%02d.jpg", "-vf", f"scale=960:-1,tile=2x{rows}:padding=4:color=white", "-frames:v", "1", "-update", "1", "-q:v", "3", lesson / "sheet.jpg")
    print("Wrote", lesson / "sheet.jpg")


def main():
    command, *args = sys.argv[1:] or ["help"]
    if command == "doctor":
        doctor()
    elif command == "start" and len(args) == 1:
        start(Path(args[0]))
    elif command == "setup":
        setup()
    elif command == "voice-options":
        tool("voice", "voice_options.py", *args)
    elif command == "draft" and args:
        lesson = Path(args[0])
        narration(lesson)
        run(sys.executable, TOOLS / "mix.py", "timeline", lesson, "--draft")
        run("node", TOOLS / "render.js", lesson, "check")
    elif command == "sheet" and len(args) > 1:
        sheet(Path(args[0]), args[1:])
    elif command == "voice" and args:
        tool("voice", "voice.py", *args)
    elif command == "build" and len(args) == 2:
        build(Path(args[0]), Path(args[1]))
    elif command == "finish" and len(args) == 2:  # the same without recording; needs every voice line
        finish(Path(args[0]), Path(args[1]))
    elif command == "thumbs" and args:
        run("node", TOOLS / "thumbs.js", *args)
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
