#!/usr/bin/env bash
# Assemble Short 1 (9:16, no VO). Each segment: source clip, speed factor.
set -e
C=../../clips/shorts
SEGS=(
  "$C/s1_01_hook_almost_closed.mp4 1.0"
  "$C/s1_02_arms_sum.mp4 1.8"
  "$C/s1_03_gcd_reduce.mp4 1.5"
  "$C/s1_04_lcm_clock.mp4 2.0"
  "$C/s1_3d_three_planes.mp4 2.0"
  "$C/s1_05_point_budget.mp4 2.0"
  "$C/s1_06_snap_closed.mp4 1.0"
)
rm -f list.txt
for i in "${!SEGS[@]}"; do
  set -- ${SEGS[$i]}; src=$1; f=$2
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  out=$(echo "$dur / $f" | bc -l)
  last=$(( i == ${#SEGS[@]} - 1 ))
  fo=""; [ $last = 1 ] && fo=",fade=out:st=$(echo "$out-0.6" | bc -l):d=0.6"
  ffmpeg -loglevel error -y -i "$src" -loop 1 -i cap$i.png -loop 1 -i brand.png \
    -f lavfi -i "color=c=0x0a0c11:s=1080x1920:r=30:d=$out" -filter_complex "
    [0:v]setpts=PTS/$f,fps=30,scale=864:1536:flags=lanczos[v];
    [1:v]format=rgba,fade=in:st=0.15:d=0.45:alpha=1[c];
    [3:v][v]overlay=108:262:shortest=1[a];
    [a][c]overlay=0:8:shortest=1[b];
    [b][2:v]overlay=0:1806:shortest=1$fo[o]" -map "[o]" -t $out -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 seg$i.mp4
  echo "file 'seg$i.mp4'" >> list.txt
done
ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -c copy -movflags +faststart short1_why_it_always_closes.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 short1_why_it_always_closes.mp4
