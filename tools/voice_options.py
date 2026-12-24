"""Make three generated voices from a description, so that the channel gets a voice of its own.

Usage: python tools/kit.py voice-options "A man in his thirties, warm, clear and confident teacher" ["sentence to read"]
Listen to channel/voice-option-1.wav to 3.wav, then copy the one you like to channel/voice.wav.
"""
import os
import sys
from pathlib import Path

import soundfile as sf
import torch

if not hasattr(torch.jit, "script"):  # removed in new PyTorch, still used by voxcpm
    torch.jit.script = lambda f=None, *a, **k: f if f else (lambda g: g)
from voxcpm import VoxCPM

CHANNEL = Path(os.environ["KIT_CHANNEL"])
SENTENCE = {"hi": "नमस्ते दोस्तों। आज हम एक नया topic step by step सीखेंगे। पहले problem देखेंगे, फिर उसका solution समझेंगे, और आख़िर में एक real example करेंगे।"}
description = sys.argv[1] if len(sys.argv) > 1 else "A man in his thirties, warm, clear and confident teacher"
sentence = sys.argv[2] if len(sys.argv) > 2 else SENTENCE.get(os.environ["KIT_LANGUAGE"], "Hello and welcome. Today we will learn one new topic, step by step. First the problem, then the solution, and at the end a real example.")
model = VoxCPM.from_pretrained(os.environ.get("VOX_MODEL", "openbmb/VoxCPM2"), load_denoiser=False, optimize=False)
for seed in (1, 2, 3):
    torch.manual_seed(seed)
    audio = model.generate(text=f"({description}){sentence}", cfg_value=2.0, inference_timesteps=10)
    path = CHANNEL / f"voice-option-{seed}.wav"
    sf.write(path, audio, model.tts_model.sample_rate, subtype="PCM_16")
    print("Wrote", path, flush=True)
