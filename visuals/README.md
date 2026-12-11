# Lucid Geometry explainer visuals

Standalone three.js (0.179.1, vendored) demos and recorded clips for the explainer and the three shorts. See `SHOTLIST.md` for which clip goes with which script beat.

## Preview live

ES modules and HDR loading need HTTP, so double-clicking the files won't work:

```
cd lucid-geometry-visuals
python3 -m http.server 8000
# open http://localhost:8000/demos/07_seven_lobes.html
# vertical 9:16 layout: add ?v=1
```

The demos loop. Hero variants take query params, for example
`demos/01_cold_open.html?mode=orbit&mats=silver&hdr=../hdri/nebula1_4k.hdr&thick=0.25`.
The modes are `hero`, `topTilt`, `orbit` and `pullback`. There is also `grow=0.985`, `segs=[...JSON...]`, `d=<seconds>` and `notag`.

## Re-render

You need Node 18+, the `playwright` package with Chromium, and `ffmpeg`.

```
node record.mjs 07_seven_lobes                    # → clips/07_seven_lobes.mp4 (1920×1080)
node record.mjs 07_seven_lobes --v                # 1080×1920
node record.mjs 07_seven_lobes --still 13         # PNG of one frame
node record.mjs 01_cold_open --q "mode=orbit&mats=mirror" --fps 60 --out clips/x.mp4
./render_all.sh                                   # everything in jobs.txt
```

The recorder steps `window.__frame(t)` frame by frame, so renders are deterministic and never drop frames, whatever the machine's speed. Use `--fps 60` for smoother hero shots.

## Layout

- `lib/common.js`: stage, renderer (ACES, sRGB), the ports of `generatePathPoints` and the tube builder, the app's materials, fat lines, arrows, overlay text, and timing helpers
- `demos/*.html|js`: one beat each
- `hdri/`: HDRIs (space, sunset, indoor) copied from the site's `public/hdri/`
- `clips/main`, `clips/shorts`: rendered H.264 MP4s
- `stills/`: contact sheets from building
