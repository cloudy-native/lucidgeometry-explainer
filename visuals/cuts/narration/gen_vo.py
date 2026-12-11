#!/usr/bin/env python3
# Generate one VO file per clip with Fish Audio (cloned voice). Reads FISH_API_KEY from ../../../.env or the environment.
# usage: python3 gen_vo.py   (run from this folder) -> vo/<clip>.mp3
import json, os, pathlib, urllib.request, sys
here = pathlib.Path(__file__).resolve().parent
key = os.environ.get("FISH_API_KEY")
for p in [here / ".env", *[q / ".env" for q in here.parents]]:
    if not key and p.exists():
        for line in p.read_text().splitlines():
            if line.startswith("FISH_API_KEY="): key = line.split("=", 1)[1].strip().strip('"\'')
if not key: sys.exit("FISH_API_KEY not found")
VOICE = os.environ.get("FISH_VOICE", "6213fa0acc9a4d0c9cab5874bda62d44")
MODEL = os.environ.get("FISH_MODEL", "s1")
lines = json.loads((here / "narration.json").read_text())
(here / "vo").mkdir(exist_ok=True)
only = sys.argv[1:]
for clip, text in lines.items():
    if only and clip not in only: continue
    out = here / "vo" / f"{clip}.mp3"
    body = json.dumps({"text": text, "reference_id": VOICE, "format": "mp3", "mp3_bitrate": 192, "normalize": True, "latency": "normal"}).encode()
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=body, method="POST",
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json", "model": MODEL})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: out.write_bytes(r.read())
        print("ok", clip, out.stat().st_size, "bytes", flush=True)
    except urllib.error.HTTPError as e:
        print("FAIL", clip, e.code, e.read()[:300].decode(errors="replace"), flush=True); sys.exit(1)
