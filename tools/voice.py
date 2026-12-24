"""Record the narration in the channel's voice (VoxCPM2).

Usage: python voice.py LESSON_DIR [LESSON_DIR ...]
       python voice.py LESSON_DIR --redo 3.2,4.1 --seed 7    record these lines again
       python voice.py LESSON_DIR --flagged --seed 7         record the lines check_voice.py flagged

Reads narration.json and writes voice/<id>.wav for each line. Lines whose text
has not changed are skipped, so it is safe to stop and start again.
The model is downloaded at the first run. Set VOX_MODEL to use a folder that already holds it.
"""
import argparse
import json
import os
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

if not hasattr(torch.jit, "script"):  # removed in new PyTorch, still used by voxcpm
    torch.jit.script = lambda f=None, *a, **k: f if f else (lambda g: g)

CHANNEL = Path(os.environ.get("KIT_CHANNEL", Path(__file__).resolve().parent.parent / "channel"))
REFERENCE = CHANNEL / "voice.wav"
STYLE = "(slow pace, clear and confident teacher)"  # guides the delivery; it is not spoken


def trim(audio, rate):
    loud = np.where(np.abs(audio) > 0.012)[0]
    return audio[max(0, loud[0] - int(0.03 * rate)):loud[-1] + int(0.09 * rate)]


def main():
    args = argparse.ArgumentParser()
    args.add_argument("lessons", nargs="+")
    args.add_argument("--redo", default="")
    args.add_argument("--seed", type=int, default=1)
    args.add_argument("--flagged", action="store_true", help="re-record the lines that check_voice.py flagged")
    args = args.parse_args()
    redo = set(filter(None, args.redo.split(",")))
    if args.flagged:
        checked = json.loads((Path(args.lessons[0]) / "voice/check.json").read_text(encoding="utf-8"))
        redo = {key for key, result in checked.items() if result.get("flag")}
        if not redo:
            return

    if not REFERENCE.exists():
        raise SystemExit("channel/voice.wav is missing. Make one with: python tools/kit.py voice-options")
    from voxcpm import VoxCPM
    torch.set_num_threads(os.cpu_count())
    model = VoxCPM.from_pretrained(os.environ.get("VOX_MODEL", "openbmb/VoxCPM2"), load_denoiser=False, optimize=False)
    rate = model.tts_model.sample_rate
    for lesson in args.lessons:
        folder = Path(lesson) / "voice"
        folder.mkdir(exist_ok=True)
        for line in json.load(open(Path(lesson) / "narration.json", encoding="utf-8")):
            wav, text = folder / f"{line['id']}.wav", folder / f"{line['id']}.txt"
            done = wav.exists() and text.exists() and text.read_text(encoding="utf-8") == line["say"]
            if (line["id"] not in redo) if redo else done:
                continue
            start = time.time()
            for seed in range(args.seed, args.seed + 3):  # a strange pace means a bad take, so try again
                torch.manual_seed(seed)
                audio = model.generate(text=STYLE + line["say"], reference_wav_path=str(REFERENCE), cfg_value=2.0, inference_timesteps=10)
                audio = trim(audio, rate)
                if 11.5 < len(line["say"]) / (len(audio) / rate) < 21:
                    break
            sf.write(wav, audio, rate, subtype="PCM_16")
            text.write_text(line["say"], encoding="utf-8")
            seconds = len(audio) / rate
            print(f"{lesson} {line['id']} {seconds:.1f}s, {len(line['say']) / seconds:.1f} chars/s, took {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
