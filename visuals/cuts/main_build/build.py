#!/usr/bin/env python3
# Assemble the captions-only main explainer from cut.json. Clip framed at 1652x929, caption band below.
import json, subprocess, os, sys
CLIPS = sys.argv[1] if len(sys.argv) > 1 else "../visuals/clips/main"
cut = json.load(open("cut.json"))
os.makedirs("seg", exist_ok=True)
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]).decode())
lst = []
for i, s in enumerate(cut):
    out = f"seg/{i:02d}.mp4"
    if "card" in s:
        d = 4.0 if s.get("end") else (3.5 if i == 1 else 2.5)
        fo = f"fade=in:st=0:d=0.4,fade=out:st={d-0.4}:d=0.4"
        cmd = ["ffmpeg","-loglevel","error","-y","-loop","1","-framerate","30","-i",f"png/card{i}.png","-t",str(d),"-vf",f"{fo},format=yuv420p"]
    else:
        src = f"{CLIPS}/{s['clip']}.mp4"; d = dur(src)
        inputs = ["-i", src, "-f","lavfi","-i",f"color=c=0x0a0c11:s=1920x1080:r=30:d={d}"]
        fc = ["[0:v]fps=30,scale=1652:929:flags=lanczos[v]", "[1:v][v]overlay=134:12:shortest=1[b0]"]
        caps = s["caps"]
        for k, (st, _) in enumerate(caps):
            en = caps[k+1][0] if k + 1 < len(caps) else d
            inputs += ["-loop","1","-framerate","30","-t",str(d),"-i",f"png/cap{i}_{k}.png"]
            fc.append(f"[{k+2}:v]format=rgba,fade=in:st={st}:d=0.35:alpha=1,fade=out:st={max(st+0.4,en-0.35)}:d=0.3:alpha=1[c{k}]")
            fc.append(f"[b{k}][c{k}]overlay=0:941:shortest=1[b{k+1}]")
        last = f"b{len(caps)}"
        if i == 0: fc.append(f"[{last}]fade=in:st=0:d=0.5[o]")
        else: fc.append(f"[{last}]null[o]")
        cmd = ["ffmpeg","-loglevel","error","-y",*inputs,"-filter_complex",";".join(fc),"-map","[o]","-t",str(d)]
    cmd += ["-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-r","30", out]
    subprocess.run(cmd, check=True); lst.append(out); print("ok", out, flush=True)
open("list.txt","w").write("".join(f"file '{f}'\n" for f in lst))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i","list.txt","-c","copy","-movflags","+faststart","main_explainer_captions.mp4"], check=True)
print("total", dur("main_explainer_captions.mp4"))
