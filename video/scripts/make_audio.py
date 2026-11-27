"""Синтез фоновой музыки и звуковых эффектов для промо-ролика.

Запуск (из папки video):  python3 scripts/make_audio.py
Результат: public/music.wav, public/whoosh.wav, public/ding.wav,
           public/pop.wav, public/notify.wav
Нужен только numpy.
"""

import os
import wave

import numpy as np

SR = 44100
BPM = 120
BEAT = 60 / BPM
LENGTH = 21.9  # секунд — совпадает с длительностью ролика (657 кадров при 30 fps)
OUT = os.path.join(os.path.dirname(__file__), "..", "public")
rng = np.random.default_rng(7)


def note(name: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7,
             "G#": 8, "A": 9, "A#": 10, "B": 11}
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


def write(path: str, left: np.ndarray, right: np.ndarray | None = None) -> None:
    if right is None:
        right = left
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    stereo = stereo / peak * 0.89  # пик около -1 dBFS
    data = (stereo * 32767).astype("<i2").tobytes()
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)
    print("written", os.path.relpath(path), f"{len(left) / SR:.2f}s")


def one_pole_lowpass(x: np.ndarray, cutoff: np.ndarray) -> np.ndarray:
    """Однополюсный ФНЧ с меняющейся частотой среза (для коротких звуков)."""
    y = np.zeros_like(x)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def soft_tone(freq: float, t: np.ndarray, harmonics: int = 4) -> np.ndarray:
    out = np.zeros_like(t)
    for h in range(1, harmonics + 1):
        out += np.sin(2 * np.pi * freq * h * t) / (h ** 1.6)
    return out


# ---------------------------------------------------------------- музыка
def make_music() -> None:
    n = int(LENGTH * SR)
    t = np.arange(n) / SR
    left = np.zeros(n)
    right = np.zeros(n)

    # I–V–vi–IV в до мажоре, по одному такту (4 доли = 2 с) на аккорд
    chords = [
        ["C3", "C4", "E4", "G4"],
        ["G2", "B3", "D4", "G4"],
        ["A2", "A3", "C4", "E4"],
        ["F2", "A3", "C4", "F4"],
    ]
    bar = 4 * BEAT
    bars = int(np.ceil(LENGTH / bar))

    # Огибающая «пампинга» от бочки — приглушает пэд на каждой доле
    duck = np.ones(n)
    kick_start = bar  # бочка вступает со второго такта
    for b in range(int(LENGTH / BEAT)):
        start = b * BEAT
        if start < kick_start or start > LENGTH - 2 * BEAT:
            continue
        i0 = int(start * SR)
        seg = np.arange(min(int(0.35 * SR), n - i0)) / SR
        duck[i0:i0 + len(seg)] = np.minimum(duck[i0:i0 + len(seg)], 1 - 0.55 * np.exp(-seg / 0.12))

    for b in range(bars):
        chord = chords[b % 4] if b < bars - 1 else chords[0]
        s0 = b * bar
        i0 = int(s0 * SR)
        i1 = min(n, int((s0 + bar + 0.4) * SR))
        seg_t = t[i0:i1] - s0
        env = np.minimum(1, seg_t / 0.35) * np.exp(-np.maximum(0, seg_t - bar) / 0.15)
        pad = np.zeros_like(seg_t)
        for k, nm in enumerate(chord[1:]):
            f = note(nm)
            pad += soft_tone(f * (1 + 0.0015 * (k - 1)), seg_t, 3) * 0.16
        left[i0:i1] += pad * env * (1 - 0.15 * np.sin(2 * np.pi * 0.25 * seg_t))
        right[i0:i1] += pad * env * (1 + 0.15 * np.sin(2 * np.pi * 0.25 * seg_t))

        # Бас: восьмые по основному тону, с затуханием
        root = note(chord[0])
        for e in range(8):
            es = s0 + e * BEAT / 2
            if es >= LENGTH - 0.05:
                break
            j0 = int(es * SR)
            j1 = min(n, j0 + int(0.24 * SR))
            et = t[j0:j1] - es
            amp = 0.0 if (b == 0 and e < 4) else (0.30 if e % 2 else 0.22)
            tone = np.sin(2 * np.pi * root * et) + 0.25 * np.sin(2 * np.pi * root * 2 * et)
            val = tone * amp * np.minimum(1, et / 0.005) * np.exp(-et / 0.12)
            left[j0:j1] += val
            right[j0:j1] += val

        # Арпеджио «пиццикато» по нотам аккорда (с третьего такта)
        if b >= 2:
            arp = chord[1:] + [chord[2]]
            for e in range(8):
                es = s0 + e * BEAT / 2
                if es >= LENGTH - 2 * BEAT:
                    break
                f = note(arp[e % 4]) * 2
                j0 = int(es * SR)
                j1 = min(n, j0 + int(0.4 * SR))
                et = t[j0:j1] - es
                pl = (np.sin(2 * np.pi * f * et) + 0.3 * np.sin(2 * np.pi * f * 2 * et))
                pl *= np.minimum(1, et / 0.003) * np.exp(-et / 0.13) * 0.11
                pan = 0.35 if e % 2 else -0.35
                left[j0:j1] += pl * (1 - pan)
                right[j0:j1] += pl * (1 + pan)

    left *= 1.0
    # Пэд приглушается бочкой
    left *= duck
    right *= duck

    # Ударные
    beats = int(LENGTH / BEAT)
    for b in range(beats):
        s = b * BEAT
        if s < kick_start or s > LENGTH - 2 * BEAT:
            continue
        # бочка
        i0 = int(s * SR)
        i1 = min(n, i0 + int(0.32 * SR))
        et = t[i0:i1] - s
        freq = 48 + 110 * np.exp(-et / 0.03)
        phase = 2 * np.pi * np.cumsum(freq) / SR
        kick = np.sin(phase) * np.exp(-et / 0.11) * 0.75
        left[i0:i1] += kick
        right[i0:i1] += kick
        # хлопок на 2-й и 4-й доле (с третьего такта)
        if b % 2 == 1 and s >= 2 * bar:
            j1 = min(n, i0 + int(0.2 * SR))
            et2 = t[i0:j1] - s
            noise = rng.standard_normal(len(et2))
            noise = np.diff(noise, prepend=0)
            clap = noise * np.exp(-et2 / 0.05) * 0.16
            left[i0:j1] += clap
            right[i0:j1] += clap * 0.9
        # хай-хэт на слабую долю
        hs = s + BEAT / 2
        h0 = int(hs * SR)
        h1 = min(n, h0 + int(0.06 * SR))
        if h1 > h0:
            et3 = t[h0:h1] - hs
            hn = np.diff(np.diff(rng.standard_normal(len(et3) + 2)))
            hat = hn * np.exp(-et3 / 0.018) * 0.05
            left[h0:h1] += hat * 0.8
            right[h0:h1] += hat

    # Плавное начало и конец
    fade_in = np.minimum(1, t / 0.6)
    fade_out = np.clip((LENGTH - t) / 1.8, 0, 1) ** 1.5
    left *= fade_in * fade_out
    right *= fade_in * fade_out

    # Мягкое ограничение
    left = np.tanh(left * 1.2)
    right = np.tanh(right * 1.2)
    write(os.path.join(OUT, "music.wav"), left, right)


# ---------------------------------------------------------------- эффекты
def make_whoosh() -> None:
    dur = 0.7
    t = np.arange(int(dur * SR)) / SR
    x = rng.standard_normal(len(t))
    cutoff = 300 + 5200 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    y = one_pole_lowpass(x, cutoff)
    y = one_pole_lowpass(y, cutoff)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    pan = np.clip(t / dur, 0, 1)
    write(os.path.join(OUT, "whoosh.wav"), y * env * (1.2 - pan), y * env * (0.2 + pan))


def bell(freq: float, t: np.ndarray, decay: float) -> np.ndarray:
    partials = [(1.0, 1.0), (2.0, 0.35), (2.76, 0.18), (5.4, 0.06)]
    out = np.zeros_like(t)
    for ratio, amp in partials:
        out += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * ratio / decay)
    return out * np.minimum(1, t / 0.002)


def make_ding() -> None:
    dur = 1.6
    t = np.arange(int(dur * SR)) / SR
    y = bell(note("E6"), t, 0.9)
    off = int(0.09 * SR)
    y2 = np.zeros_like(t)
    y2[off:] = bell(note("B6"), t[: len(t) - off], 0.8)
    write(os.path.join(OUT, "ding.wav"), y + 0.9 * y2)


def make_pop() -> None:
    dur = 0.18
    t = np.arange(int(dur * SR)) / SR
    freq = 320 + 520 * np.exp(-t / 0.025)
    y = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.045)
    write(os.path.join(OUT, "pop.wav"), y)


def make_notify() -> None:
    dur = 0.9
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for start, nm in [(0.0, "A5"), (0.11, "E6")]:
        i = int(start * SR)
        tt = t[: len(t) - i]
        f = note(nm)
        tone = (np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 4 * tt)) * np.exp(-tt / 0.18)
        y[i:] += tone * np.minimum(1, tt / 0.002)
    write(os.path.join(OUT, "notify.wav"), y)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    make_music()
    make_whoosh()
    make_ding()
    make_pop()
    make_notify()
