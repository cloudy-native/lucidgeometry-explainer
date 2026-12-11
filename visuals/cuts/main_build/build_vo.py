#!/usr/bin/env python3
# Narrated main cut. Needs vo/<clip>.mp3|wav for each clip in narration.json (cloned-voice TTS output).
# Each clip segment lasts max(clip, 0.4 + VO + 0.6); if the VO runs long, the last frame holds.
import json, subprocess, os, sys, glob
CLIPS = sys.argv[1] if len(sys.argv) > 1 else "clips"
VO = sys.argv[2] if len(sys.argv) > 2 else "vo"
cut = json.load(open("cut.json"))
os.makedirs("seg_vo", exist_ok=True)
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]).decode())
def vofile(c):
    g = glob.glob(f"{VO}/{c}.*"); return g[0] if g else None
enc = ["-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-r","30","-c:a","aac","-b:a","192k","-ar","48000","-ac","2"]
lst = []
for i, s in enumerate(cut):
    out = f"seg_vo/{i:02d}.mp4"
    if "card" in s:
        d = 4.0 if s.get("end") else (3.5 if i == 1 else 2.0)
        cmd = ["ffmpeg","-loglevel","error","-y","-loop","1","-framerate","30","-i",f"png/card{i}.png","-f","lavfi","-i","anullsrc=r=48000:cl=stereo",
               "-t",str(d),"-vf",f"fade=in:st=0:d=0.3,fade=out:st={d-0.3}:d=0.3,format=yuv420p","-map","0:v","-map","1:a"]
    else:
        src = f"{CLIPS}/{s['clip']}.mp4"; cd = dur(src); vf = vofile(s["clip"])
        vd = dur(vf) if vf else 0
        d = max(cd, 0.4 + vd + 0.6) if vf else cd
        hold = d - cd
        inputs = ["-i", src, "-f","lavfi","-i",f"color=c=0x0a0c11:s=1920x1080:r=30:d={d}"]
        fc = [f"[0:v]fps=30,scale=1652:929:flags=lanczos,tpad=stop_mode=clone:stop_duration={hold:.3f}[v]", "[1:v][v]overlay=134:12:shortest=1[b0]"]
        caps = s["caps"]
        # stretch caption timings proportionally when the segment is held longer
        k_ = d / cd
        for k, (st, _) in enumerate(caps):
            st2 = st * k_; en = caps[k+1][0] * k_ if k + 1 < len(caps) else d
            inputs += ["-loop","1","-framerate","30","-t",str(d),"-i",f"png/cap{i}_{k}.png"]
            fc.append(f"[{k+2}:v]format=rgba,fade=in:st={st2}:d=0.35:alpha=1,fade=out:st={max(st2+0.4,en-0.35)}:d=0.3:alpha=1[c{k}]")
            fc.append(f"[b{k}][c{k}]overlay=0:941:shortest=1[b{k+1}]")
        last = f"b{len(caps)}"
        fc.append(f"[{last}]{'fade=in:st=0:d=0.5' if i == 0 else 'null'}[o]")
        ai = len(caps) + 2
        if vf:
            inputs += ["-i", vf]
            fc.append(f"[{ai}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=400|400,apad=whole_dur={d}[a]")
        else:
            inputs += ["-f","lavfi","-t",str(d),"-i","anullsrc=r=48000:cl=stereo"]; fc.append(f"[{ai}:a]anull[a]")
        cmd = ["ffmpeg","-loglevel","error","-y",*inputs,"-filter_complex",";".join(fc),"-map","[o]","-map","[a]","-t",str(d)]
    subprocess.run(cmd + enc + [out], check=True); lst.append(out); print("ok", out, flush=True)
open("list_vo.txt","w").write("".join(f"file '{f}'\n" for f in lst))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i","list_vo.txt","-c:v","copy","-af","loudnorm=I=-16:TP=-1.5:LRA=11","-c:a","aac","-b:a","192k","-movflags","+faststart","main_explainer_narrated.mp4"], check=True)
print("total", dur("main_explainer_narrated.mp4"))
