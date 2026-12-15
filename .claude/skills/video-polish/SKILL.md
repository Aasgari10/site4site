---
name: video-polish
description: Improve a talking-head video Ali recorded (Fiverr intro, Instagram, a panel tutorial) — natural light, framing, noise removal and a clearer voice, burned-in subtitles, background blur or replacement, and a pronunciation check of his English. Use when he sends a video to make it look and sound better.
---

# Polishing a recorded video

Getting the file: the chat upload fails above ~10 MB; he can push it to a repository with git from Git Bash (a **private** one — `a` was public by mistake: remind him to delete such repos). Files over 100 MB are refused by GitHub: send the compressed copy only.

## Picture

`ffmpeg -vf "crop=…,scale=1920:1080,hqdn3d=2:2:4:4,curves=master='0/0 0.25/0.33 0.5/0.6 0.75/0.82 1/1',eq=contrast=1.06:saturation=1.12:gamma_r=1.03:gamma_b=0.97,unsharp=5:5:0.4"` — lifts shadows and skin, a little warmth, less noise. Crop a little to drop clutter at the edges. Show a before/after still first.

## Sound

`highpass=f=85, arnndn=m=sh.rnnn:mix=0.85` (RNNoise model `sh.rnnn` from GregorR/rnnoise-models on GitHub), `afftdn=nr=8:nf=-45`, a small cut at 200 Hz and lift at 3.2 kHz, `acompressor`, `loudnorm=I=-16:TP=-1.5`. Report the speech-to-noise gap before and after.

## Background

`scripts/background.py` — Robust Video Matting (`rvm_mobilenetv3_fp32.onnx` from the PeterL1n/RobustVideoMatting GitHub release, onnxruntime). Mode A, a portrait-lens blur of his own room, looks natural; a synthetic studio (mode B) looks pasted because his face is lit by daylight. Recommend A; never change his face or voice (trust on Fiverr).

## Subtitles

Burn the correct text (`subtitles=subs.srt:force_style=…`, white bold, dark box): they also cover any word he says unclearly. Keep a version without.

## Pronunciation check

Transcribe with faster-whisper `small.en` (HuggingFace; set `HF_HUB_DISABLE_XET=1`, pass the audio as a float array) with word probabilities; words heard wrong or below ~0.6 are the ones to practise. Make a practice file with Kokoro (`kokoro-onnx`, model files from the thewh1teagle/kokoro-onnx GitHub release, voice `am_michael`, speed 0.85). His earlier slips: «can» (sounded like can't — keep it short: kən), Replit (REP-lit), Bolt, pages (PAY-jiz, not pags), delivery (di-LIV-er-ee). A word can't be convincingly re-voiced in his own voice: re-record the sentence and cut it in behind a small punch-in.

Fiverr limits for the intro video: about 75 s and 50 MB.
