#!/bin/bash
# contact sheet: sheet.sh <CompId> <out.png> <t1,t2,...seconds>
set -e
export REMOTION_BROWSER=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
comp=$1; out=$2; times=$3; cols=${4:-3}
tmp=$(mktemp -d)/frames; mkdir -p $tmp
frames=$(python3 -c "print(','.join(str(round(float(x)*30)) for x in '$times'.split(',')))")
npx remotion render $comp $tmp --frames=$frames --image-format=jpeg --scale=${SCALE:-0.4} --log=error >/dev/null 2>$tmp/err.txt || { cat $tmp/err.txt | head -30; exit 1; }
python3 - "$tmp" "$out" "$cols" <<'PY'
import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.jpeg'))
cols = int(sys.argv[3]); ims = [Image.open(f) for f in fs]
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (w * cols, h * rows))
for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(sys.argv[2])
PY
rm -rf $tmp
