"""Generate voiceover lines with Kokoro (local TTS) and compute the timing table.
Usage: python gen_vo.py <model_dir> [--only id,id]
"""
import json, sys, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
model_dir = sys.argv[1]
only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 and sys.argv[2] == "--only" else None
cfg = json.load(open(os.path.join(here, "vo.json")))
k = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))
out_dir = os.path.join(root, "public", "vo")
os.makedirs(out_dir, exist_ok=True)
timing = {"scenes": {}, "lines": {}}
t0 = 0.0
for sc in cfg["scenes"]:
    t = 0.0
    timing["scenes"][sc["id"]] = {"start": t0, "dur": sc["dur"]}
    for ln in sc["lines"]:
        v = cfg["voices"][ln.get("who", "N")]
        path = os.path.join(out_dir, ln["id"] + ".wav")
        if not os.path.exists(path) or (only and ln["id"] in only) or (only is None and "--force" in sys.argv):
            samples, sr = k.create(ln.get("say", ln["text"]), voice=v["voice"], speed=v["speed"], lang="en-gb" if v["voice"].startswith("b") else "en-us")
            # trim silence, normalise
            a = np.abs(samples); idx = np.where(a > 0.01)[0]
            samples = samples[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.12 * sr)]
            samples = samples / max(1e-6, np.max(np.abs(samples))) * 0.9
            sf.write(path, samples, sr)
        info = sf.info(path)
        d = info.frames / info.samplerate
        t += ln["gap"]
        timing["lines"][ln["id"]] = {"scene": sc["id"], "start": round(t, 3), "dur": round(d, 3), "text": ln["text"], "who": ln.get("who", "N")}
        t += d
    slack = sc["dur"] - t
    print(f'{sc["id"]}: speech ends {t:6.2f}s of {sc["dur"]}s  slack {slack:5.2f}s' + ("   <-- OVER" if slack < 0.5 else ""))
    t0 += sc["dur"]
timing["total"] = t0
json.dump(timing, open(os.path.join(root, "src", "timing.json"), "w"), indent=1)
