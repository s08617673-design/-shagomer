"""Synthesise the music + sound-effects bed (public/audio/bed.m4a) from the timing and cue tables.
Everything is generated with numpy/scipy, so there are no third-party recordings in the film."""
import json, os
import numpy as np
from scipy import signal
import soundfile as sf

SR = 44100
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
T = json.load(open(os.path.join(root, "src", "timing.json")))
CUES = json.load(open(os.path.join(root, "src", "cues.json")))
TOTAL = T["total"]
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)

def S(scene): return T["scenes"][scene]["start"]
def Ls(i): l = T["lines"][i]; return S(l["scene"]) + l["start"]
def Le(i): l = T["lines"][i]; return S(l["scene"]) + l["start"] + l["dur"]
def Q(name):
    c = CUES[name]; base = S(c["scene"])
    if c["ref"]:
        l = T["lines"][c["ref"]]; base += l["start"] + (l["dur"] if c.get("anchor") == "end" else 0)
    return base + c["off"]

music = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))

def place(buf, t, sig, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += sig[:n] * gain * l * 1.414
    buf[i:i + n, 1] += sig[:n] * gain * r * 1.414

def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2):
    sos = signal.butter(order, f, kind, fs=SR, output="sos"); return signal.sosfilt(sos, x)
def noise(d): return rng.standard_normal(int(d * SR))
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
QUAL = {"": [0, 4, 7], "m": [0, 3, 7], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "7": [0, 4, 7, 10], "add9": [0, 4, 7, 14], "madd9": [0, 3, 7, 14], "sus2": [0, 2, 7], "sus4": [0, 5, 7]}
def chord(name, octave=4):
    r = name[:2] if len(name) > 1 and name[1] in "#b" else name[:1]
    q = name[len(r):]
    base = 12 * (octave + 1) + NOTE[r]
    return [base + i for i in QUAL[q]]

def tone(m, d, kind):
    f = midi(m); t = tt(d)
    if kind == "keys":
        env = np.exp(-t * 2.4) * (1 - np.exp(-t * 180))
        w = np.sin(2*np.pi*f*t) + 0.45*np.sin(4*np.pi*f*t)*np.exp(-t*4) + 0.2*np.sin(6*np.pi*f*t)*np.exp(-t*7) + 0.5*np.sin(2*np.pi*f*1.003*t)
    elif kind == "box":
        env = np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
        w = np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*7) + 0.25*np.sin(2*np.pi*f*5.43*t)*np.exp(-t*12)
    elif kind == "pluck":
        env = np.exp(-t * 8) * (1 - np.exp(-t * 300))
        w = np.sin(2*np.pi*f*t) + 0.5*np.sin(4*np.pi*f*t)*np.exp(-t*10) + 0.25*np.sin(6*np.pi*f*t)*np.exp(-t*14)
    elif kind in ("pad", "str"):
        a = min(1.4, d * 0.3); r = min(1.8, d * 0.4)
        env = np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
        w = sum(np.sin(2*np.pi*f*(1+dt)*t + ph) for dt, ph in [(-0.004, 0), (0.0, 1), (0.004, 2)]) / 3
        w = w + 0.3*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t)
        if kind == "str": w = w * (0.62 + 0.38*np.sin(2*np.pi*6.5*t)) + 0.2*np.sin(8*np.pi*f*t)
    elif kind == "bass":
        env = (1 - np.exp(-t * 60)) * np.exp(-t * 1.1) * np.clip((d - t) / 0.15, 0, 1)
        w = np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t)
    else: raise ValueError(kind)
    return w * env

def seq(t0, t1, bpm, prog, layers, gain=1.0, fade_in=1.5, fade_out=2.5, beats_per=4):
    """prog: chord names (each lasts beats_per beats), looped over [t0,t1]. layers: dict name->level."""
    beat = 60.0 / bpm; bar = beat * beats_per
    buf = np.zeros((int((t1 - t0 + 6) * SR), 2))
    def put(t, sig, g, pan=0.0):
        i = int(t * SR); n = min(len(sig), len(buf) - i)
        if n > 0:
            buf[i:i+n, 0] += sig[:n] * g * (1 - max(0, pan)); buf[i:i+n, 1] += sig[:n] * g * (1 + min(0, pan))
    nb = int(np.ceil((t1 - t0) / bar))
    for b in range(nb):
        name = prog[b % len(prog)]; tb = b * bar
        ch = chord(name, 4); low = chord(name, 3)
        if "pad" in layers:
            for j, m in enumerate(low + [ch[0] + 12]): put(tb, tone(m, bar + 1.2, "pad"), layers["pad"] * 0.16, (j % 3 - 1) * 0.4)
        if "str" in layers:
            for j, m in enumerate(ch): put(tb, tone(m, bar + 0.6, "str"), layers["str"] * 0.15, (j % 3 - 1) * 0.5)
        if "bass" in layers:
            put(tb, tone(ch[0] - 24, bar, "bass"), layers["bass"] * 0.5)
        if "pulse" in layers:
            for q in range(beats_per * 2): put(tb + q * beat / 2, tone(ch[0] - 24, beat / 2, "bass"), layers["pulse"] * (0.5 if q % 2 == 0 else 0.3))
        if "arp" in layers:
            pat = [0, 1, 2, 1, 3 % len(ch), 2, 1, 2] if beats_per == 4 else [0, 1, 2, 1, 2, 1]
            notes = ch + [ch[0] + 12]
            for q, pi in enumerate(pat[:beats_per * 2]):
                put(tb + q * beat / 2, tone(notes[pi % len(notes)] + 12, 1.6, layers.get("arp_kind", "keys")), layers["arp"] * 0.2, 0.3 if q % 2 else -0.3)
        if "slow" in layers:  # one soft broken chord per bar
            for q, m in enumerate([ch[0], ch[1] + 12, ch[2] + 12] + ([ch[-1] + 12] if len(ch) > 3 else [])):
                put(tb + q * beat, tone(m, 3.0, layers.get("slow_kind", "keys")), layers["slow"] * 0.24, -0.2 + 0.15 * q)
        if "mel" in layers:
            mel = layers["mel_notes"][b % len(layers["mel_notes"])]
            for (off, deg, ln) in mel:
                put(tb + off * beat, tone(deg, ln * beat + 1.2, layers.get("mel_kind", "keys")), layers["mel"] * 0.34, 0.1)
    n = int((t1 - t0) * SR); env = np.ones(len(buf))
    env[:int(fade_in * SR)] = np.linspace(0, 1, int(fade_in * SR))
    fo = int(fade_out * SR); env[n:] = 0
    s0 = max(0, n - fo); env[s0:n] = np.linspace(1, 0, n - s0)
    buf *= env[:, None]
    i = int(t0 * SR); m = min(len(buf), N - i)
    music[i:i+m] += buf[:m] * gain

# --------------------------------------------------------------------- MUSIC
MOTIF = [[(0, 76, 1), (1, 79, 1), (2, 81, 2)], [(0, 79, 1), (1, 76, 1), (2, 74, 2)], [(0, 72, 1), (1, 76, 1), (2, 79, 2)], [(0, 81, 1.5), (2, 79, 2)]]
MOTIF_F = [[(0, 81, 1), (1, 84, 1), (2, 86, 2)], [(0, 84, 1), (1, 81, 1), (2, 79, 2)], [(0, 77, 1), (1, 81, 1), (2, 84, 2)], [(0, 86, 1.5), (2, 84, 2)]]
s1, s2, s3, s4, s5, s6, s7 = (S(f"s{i}") for i in range(1, 8))

# S1: mystery drone + music box
seq(s1, s1 + 15.5, 60, ["Dm", "Dm", "Bb", "Dm"], {"pad": 1.0, "slow": 0.5, "slow_kind": "box"}, gain=0.9, fade_in=1.0)
# S2: cosy café, then mystery when the door opens, then a sad tail
seq(s2 + 0.3, Q("s2_door") + 0.6, 78, ["Fmaj7", "Dm7", "Bbmaj7", "C"], {"pad": 0.7, "arp": 0.8, "bass": 0.5}, gain=0.85)
seq(Q("s2_door"), Q("s2_crash") - 0.05, 60, ["Dm", "Bb", "Gm", "A"], {"pad": 1.0, "slow": 0.6, "slow_kind": "box"}, gain=0.8, fade_out=0.15)
seq(Q("s2_crash") + 1.3, s3 + 1.0, 56, ["Dm", "Bbmaj7", "Gm", "Dm"], {"pad": 1.0, "slow": 0.7}, gain=0.85, fade_out=3)
# S3: curious plucks -> the plaque -> decision build
seq(s3 + 0.5, Q("s3_wipe") + s3 * 0 + 2.0, 92, ["Dm", "Gm", "Dm", "A"], {"arp": 0.7, "arp_kind": "pluck", "bass": 0.4}, gain=0.8)
seq(Q("s3_shine") - 0.3, Ls("s3_e") + 0.5, 60, ["Bbmaj7", "C", "Dm", "Bbmaj7", "C", "F"], {"pad": 1.0, "slow": 0.7, "slow_kind": "box"}, gain=0.85)
seq(Ls("s3_e"), s4 + 1.5, 84, ["Dm", "Bb", "F", "C", "Dm", "Bb", "F", "C"], {"pad": 0.8, "arp": 0.9, "bass": 0.7, "str": 0.5}, gain=0.9, fade_in=4, fade_out=2.0)
# S4: calm sailing theme
seq(s4 + 1.5, Le("s4_e") + 1.0, 84, ["C", "Am", "F", "G"], {"pad": 0.9, "arp": 0.7, "bass": 0.5, "mel": 0.8, "mel_notes": MOTIF}, gain=0.9, fade_in=3, fade_out=3)
# storm
seq(Le("s4_e") - 0.5, Q("s4_giant") + 0.6, 132, ["Dm", "Dm", "Bb", "Bb", "Gm", "Gm", "A", "A"], {"str": 1.3, "pulse": 0.9, "pad": 0.5}, gain=1.0, fade_in=3, fade_out=0.3)
# the light / arrival
seq(Q("s4_light") + 0.6, s5 + 1.0, 66, ["C", "G", "Am", "F", "C", "G", "F", "C"], {"pad": 1.0, "slow": 0.8, "mel": 0.6, "mel_notes": MOTIF}, gain=0.9, fade_in=3, fade_out=3)
# S5: tender, then music-box memory, then bare
seq(s5 + 0.5, Q("s5_flash"), 60, ["Am", "F", "C", "G"], {"pad": 0.9, "slow": 0.8}, gain=0.85)
seq(Q("s5_flash"), Ls("s5_f") - 0.3, 66, ["Am", "Em", "F", "C", "Dm", "Am", "F", "E"], {"slow": 1.0, "slow_kind": "box", "pad": 0.4}, gain=0.85, fade_in=0.8, beats_per=3)
seq(Ls("s5_f") - 0.6, Ls("s5_i") - 0.2, 56, ["Am", "F", "Dm", "E"], {"pad": 0.8, "slow": 0.6}, gain=0.75)
seq(Ls("s5_i") - 0.4, s6 + 1.5, 66, ["F", "G", "Am", "Am", "F", "G", "C", "C"], {"pad": 1.0, "slow": 0.9, "bass": 0.5, "str": 0.4}, gain=0.9, fade_in=2)
# S6: home, build, swell on the hug, gentle close
seq(s6 + 1.0, s6 + Ls("s6_e") - s6 + 0.5, 62, ["C", "G", "Am", "F"], {"pad": 0.9, "slow": 0.8}, gain=0.8, fade_in=2)
seq(Ls("s6_e"), Q("s6_hug") + 0.3, 72, ["F", "G", "Am", "G", "F", "G", "Am", "G"], {"pad": 1.0, "arp": 0.6, "bass": 0.6, "str": 0.5}, gain=0.85, fade_in=4, fade_out=1.0)
seq(Q("s6_hug"), s7 + 0.6, 72, ["C", "G", "Am", "F", "C", "G", "F", "C"], {"pad": 1.1, "arp": 0.8, "bass": 0.8, "str": 0.8, "mel": 1.0, "mel_notes": MOTIF}, gain=1.0, fade_in=1.2, fade_out=5)
# S7: mystery returns, icy
seq(s7 + 0.4, TOTAL, 60, ["Dm", "Dm", "Bb", "Gm", "Dm"], {"pad": 1.0, "slow": 0.7, "slow_kind": "box"}, gain=0.9, fade_out=1.2)

# reverb on the music bus
ir_t = tt(2.8); ir = rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t * 2.4)[:, None]
ir = np.stack([filt(ir[:, c], "low", 4500) for c in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([signal.fftconvolve(music[:, c], ir[:, c])[:N] for c in range(2)], 1)
music = music * 0.8 + wet * 0.33

# ----------------------------------------------------------------------- SFX
def damped(freqs, decay, d, amps=None):
    t = tt(d); amps = amps or [1] * len(freqs)
    return sum(a * np.sin(2*np.pi*f*t) * np.exp(-t * decay * (1 + i * 0.3)) for i, (f, a) in enumerate(zip(freqs, amps)))
def sfx_knock(big=False):
    d = 0.6 if big else 0.35
    w = damped([150, 265, 430] if not big else [70, 118, 190, 300], 26 if not big else 12, d, [1, 0.7, 0.4, 0.3])
    click = filt(noise(d), "low", 1800) * np.exp(-tt(d) * 90) * 0.8
    return (w + click) * (1.6 if big else 1.0)
def sfx_boom():
    t = tt(3.0); f = 52 * np.exp(-t * 0.25)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 1.6) * 1.4 + filt(noise(3.0), "low", 140) * np.exp(-t * 2.2) * 1.2
def sfx_click(): return damped([2100, 1300], 180, 0.08) * 0.6 + filt(noise(0.08), "high", 3000) * np.exp(-tt(0.08) * 200) * 0.3
def sfx_creak(d=1.1):
    t = tt(d); f = 330 + 90*np.sin(2*np.pi*1.7*t) + 50*np.sin(2*np.pi*4.3*t + 1) + 120 * t / d
    ph = 2*np.pi*np.cumsum(f)/SR
    w = signal.sawtooth(ph) * (0.5 + 0.5*np.sin(2*np.pi*23*t))
    w = filt(filt(w, "high", 500), "low", 2600)
    return w * np.sin(np.pi * t / d) ** 0.7 * 0.5
def sfx_whoosh(d=0.9, up=True):
    t = tt(d); x = noise(d); out = np.zeros_like(x)
    # sweep a band-pass by cross-fading a few fixed bands
    cs = np.linspace(300, 3200, 6) if up else np.linspace(3200, 300, 6)
    for i, c in enumerate(cs):
        w = np.exp(-((t / d - i / 5) ** 2) / 0.03)
        out += filt(x, "bandpass", [c * 0.7, c * 1.4]) * w
    return out * np.sin(np.pi * t / d) * 0.9
def sfx_paper():
    d = 0.45; t = tt(d)
    return filt(noise(d), "high", 2500) * (np.abs(np.sin(2*np.pi*9*t)) ** 3) * np.sin(np.pi*t/d) * 0.6
def sfx_thump(): return damped([110, 180], 30, 0.3) * 1.2 + filt(noise(0.3), "low", 900) * np.exp(-tt(0.3) * 60) * 0.6
def sfx_crash():
    d = 1.3; out = np.zeros(int(d * SR))
    for i in range(14):
        t0 = abs(rng.normal(0, 0.12)) if i > 2 else 0.0
        fr = rng.uniform(1800, 7000); g = rng.uniform(0.2, 0.6)
        s = damped([fr, fr * 1.51], rng.uniform(14, 34), 0.6) * g
        i0 = int(t0 * SR); n = min(len(s), len(out) - i0); out[i0:i0+n] += s[:n]
    out[:int(0.25*SR)] += filt(noise(0.25), "high", 1200) * np.exp(-tt(0.25) * 22) * 1.2
    out[:int(0.3*SR)] += damped([140], 25, 0.3) * 0.9
    return out * 0.9
def sfx_rub():
    d = 2.7; t = tt(d)
    return filt(noise(d), "bandpass", [900, 3800]) * (0.3 + 0.7 * np.abs(np.sin(2*np.pi*2.6*t))) * np.sin(np.pi*t/d) * 0.35
def sfx_shimmer():
    out = np.zeros(int(3.2 * SR))
    for i, m in enumerate([84, 88, 91, 95, 98, 103]):
        s = tone(m, 2.6, "box") * 0.5; i0 = int(i * 0.11 * SR); out[i0:i0+len(s)] += s[:len(out)-i0]
    return out
def sfx_riser(d=3.2):
    t = tt(d); f = 120 * (2 ** (t / d * 3))
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * 0.35 + filt(noise(d), "high", 1500) * 0.5) * (t / d) ** 2
def sfx_splash():
    d = 0.8; t = tt(d)
    return filt(noise(d), "bandpass", [500, 5000]) * np.exp(-t * 6) * (1 - np.exp(-t * 60)) * 0.9
def sfx_thunder():
    d = 4.5; t = tt(d)
    rumble = filt(noise(d), "low", 160, 3) * (np.exp(-t * 0.9) * (0.6 + 0.4*np.sin(2*np.pi*1.3*t + 1))) * 5.5
    crack = filt(noise(d), "bandpass", [200, 3500]) * np.exp(-t * 9) * 1.3
    return rumble + crack
def sfx_bigwave():
    d = 4.0; t = tt(d)
    return filt(noise(d), "low", 900, 2) * (np.clip(t / 1.2, 0, 1) ** 2) * np.exp(-np.clip(t - 1.2, 0, None) * 1.4) * 3.0
def sfx_bump(): return damped([85, 130], 20, 0.4) * 1.3
def sfx_drawer():
    d = 0.7; t = tt(d)
    return filt(noise(d), "bandpass", [300, 1500]) * np.sin(np.pi*t/d) * 0.45 + np.pad(damped([120], 30, 0.2), (int(0.5*SR), 0))[:len(t)] * 0.8
def sfx_clink(): return damped([2650, 4100, 5300], 22, 0.5, [1, 0.6, 0.3]) * 0.45
def sfx_wind():
    d = 9.0; t = tt(d)
    w = filt(noise(d), "bandpass", [400, 1400]) * (0.5 + 0.5*np.sin(2*np.pi*0.23*t)) + filt(noise(d), "bandpass", [1800, 3200]) * 0.3 * (0.5 + 0.5*np.sin(2*np.pi*0.41*t + 2))
    return w * np.clip(t / 2, 0, 1) * np.clip((d - t) / 2.5, 0, 1) * 0.5

GEN = {"knock": lambda: sfx_knock(), "bigknock": lambda: sfx_knock(True), "boom": sfx_boom, "click": sfx_click, "creak": sfx_creak,
       "whoosh": sfx_whoosh, "paper": sfx_paper, "thump": sfx_thump, "crash": sfx_crash, "rub": sfx_rub, "shimmer": sfx_shimmer,
       "riser": sfx_riser, "splash": sfx_splash, "thunder": sfx_thunder, "bigwave": sfx_bigwave, "bump": sfx_bump,
       "drawer": sfx_drawer, "clink": sfx_clink, "wind": sfx_wind}
LEVEL = {"knock": 0.55, "bigknock": 0.62, "boom": 0.5, "click": 0.3, "creak": 0.3, "whoosh": 0.3, "paper": 0.3, "thump": 0.45, "crash": 0.5,
         "rub": 0.3, "shimmer": 0.22, "riser": 0.3, "splash": 0.35, "thunder": 0.5, "bigwave": 0.55, "bump": 0.5, "drawer": 0.35, "clink": 0.3, "wind": 0.45}
for name, c in CUES.items():
    if c["sfx"]:
        place(fx, Q(name), GEN[c["sfx"]](), LEVEL[c["sfx"]], pan=rng.uniform(-0.15, 0.35))

# -------------------------------------------------------------- AMBIENCE
def env_curve(points):
    ts = np.arange(N) / SR
    return np.interp(ts, [p[0] for p in points], [p[1] for p in points])
ts = np.arange(N) / SR
sea = filt(rng.standard_normal(N), "bandpass", [120, 1400]) * (0.55 + 0.45 * np.sin(2*np.pi*0.13*ts)) ** 2
sea2 = filt(rng.standard_normal(N), "bandpass", [120, 1400]) * (0.55 + 0.45 * np.sin(2*np.pi*0.11*ts + 2)) ** 2
eE = Le("s4_e"); giant = Q("s4_giant"); light = Q("s4_light")
sea_env = env_curve([(0, 0), (s4 - 3.5, 0), (s4 + 1, 0.10), (eE, 0.10), (eE + 3, 0.22), (giant + 0.5, 0.27), (giant + 1.6, 0.03), (light + 2, 0.08), (s5 + Ls("s5_d") - s5 - 1, 0.08), (s5 + Ls("s5_d") - s5, 0), (s6 - 0.5, 0), (s6 + 1, 0.09), (s6 + 6.2, 0.09), (s6 + 7.4, 0), (TOTAL + 1, 0)])
amb[:, 0] += sea * sea_env; amb[:, 1] += sea2 * sea_env
rain = filt(rng.standard_normal(N), "high", 2500)
rain_env = env_curve([(0, 0), (eE + 0.5, 0), (eE + 3, 0.1), (giant + 0.6, 0.1), (giant + 3, 0.05), (light + 2.5, 0), (TOTAL + 1, 0)])
amb[:, 0] += rain * rain_env; amb[:, 1] += np.roll(rain, 7000) * rain_env
# quiet fire crackle / room in the lighthouse
room = filt(rng.standard_normal(N), "low", 300) * 0.02
room_env = env_curve([(0, 0), (Ls("s5_f") - 1, 0), (Ls("s5_f"), 1), (s6 - 1, 1), (s6, 0), (TOTAL + 1, 0)])
amb[:, 0] += room * room_env; amb[:, 1] += room * room_env

# ---------------------------------------------------------- MIX + DUCKING
duck = np.ones(N)
for l in T["lines"].values():
    a = int((S(l["scene"]) + l["start"] - 0.15) * SR); b = int((S(l["scene"]) + l["start"] + l["dur"] + 0.2) * SR)
    duck[max(0, a):b] = 0.55
k = int(0.35 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same")
# level the music: slow RMS follower pulled towards a target so quiet and loud cues sit in the same range
mono = music.mean(1); win = int(3.0 * SR)
rms = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, mode="same") + 1e-12)
lvl = 20 * np.log10(rms + 1e-9)
gain_db = np.clip(0.7 * (-23.0 - lvl), -30, 30)
gain_db[lvl < -70] = 0
music = music * (10 ** (gain_db / 20))[:, None]
bed = music * duck[:, None] + fx * 0.9 + amb * (0.6 + 0.4 * duck[:, None])
bed = np.tanh(bed * 1.1) / 1.1
bed = bed[: int(TOTAL * SR)]
fo = int(0.8 * SR); bed[-fo:] *= np.linspace(1, 0, fo)[:, None]
os.makedirs(os.path.join(root, "public", "audio"), exist_ok=True)
wav = os.path.join(root, "public", "audio", "bed.wav")
sf.write(wav, bed, SR, subtype="PCM_16")
print("bed.wav", round(len(bed) / SR, 2), "s  peak", round(float(np.max(np.abs(bed))), 3))
# the film uses a compressed copy (the wav is not committed)
import subprocess
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "192k", wav[:-4] + ".m4a"], check=True)
