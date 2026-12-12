#!/bin/bash
# Рендер ролика: кадры -> out/seq, затем сборка MP4 со звуком.
# BROWSER_EXECUTABLE — необязательный путь к Chrome Headless Shell.
# GL — режим WebGL: swangle (программный, без видеокарты) или angle (с видеокартой).
set -e
cd "$(dirname "$0")"
ARGS=(--gl="${GL:-swangle}" --concurrency="${CONCURRENCY:-4}" --timeout=240000)
if [ -n "$BROWSER_EXECUTABLE" ]; then ARGS+=(--browser-executable="$BROWSER_EXECUTABLE"); fi
rm -rf out/seq && mkdir -p out/seq
npx remotion render JupiterRace out/seq --sequence --image-format=jpeg --jpeg-quality=95 "${ARGS[@]}"
ffmpeg -y -framerate 30 -start_number 0 -i out/seq/element-%03d.jpeg -i public/audio.m4a \
  -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709" \
  -c:a copy -movflags +faststart out/bmw-m4-vs-amg-sl63-jupiter.mp4
echo "Готово: out/bmw-m4-vs-amg-sl63-jupiter.mp4"
