# The Blue Door — Episode 1: «50 Years Late»

Анимированный ролик (5:40, 1920×1080, 30 fps) с английской озвучкой, сделанный на [Remotion](https://www.remotion.dev).
Вся графика нарисована кодом (SVG), музыка и звуковые эффекты синтезированы скриптом, голос — локальный TTS (Kokoro).

## Что внутри

| Композиция  | Формат     | Что это                                                        |
| ----------- | ---------- | -------------------------------------------------------------- |
| `BlueDoor`  | 1920×1080  | Полная серия, 7 сцен, 5:40                                     |
| `Short1`    | 1080×1920  | Сцены 1–2, обрывается на дате «1974» + «Full story on the channel.» |
| `Short2`    | 1080×1920  | Сцена 5 — два неотправленных письма                            |
| `Thumbnail` | 1280×720   | Обложка «50 YEARS LATE»                                        |
| `S1`…`S7`   | 1920×1080  | Отдельные сцены (удобно править по одной)                      |

Текст закадрового голоса с таймкодами — в [`SCRIPT.md`](SCRIPT.md).

## Структура

- `scripts/vo.json` — текст озвучки, голоса и паузы между репликами.
- `scripts/gen_vo.py` — озвучивает реплики (Kokoro) и пишет `src/timing.json`.
- `src/cues.json` — звуковые/визуальные события, привязанные к репликам (стук, гром, штамп…).
- `scripts/gen_bed.py` — синтезирует музыку и эффекты в `public/audio/bed.m4a`.
- `src/chars.tsx` — герои: Noodle (лис), Mr. Brooks (енот), Old Pebble (барсук).
- `src/sets.tsx`, `src/sea.tsx` — декорации: кафе, синяя дверь, море, маяк, комната смотрителя.
- `src/scenes/S1…S7.tsx` — сцены; `src/Film.tsx` — сборка, звук и субтитры; `src/Shorts.tsx`, `src/Thumb.tsx`.

Анимация синхронизируется с голосом автоматически: сцены берут время начала реплик из `timing.json`,
поэтому после правки текста достаточно заново запустить два скрипта и рендер.

## Команды

```bash
npm i
npx remotion studio                       # предпросмотр

# рендер
npx remotion render BlueDoor out/blue-door-ep1-50-years-late.mp4
npx remotion render Short1 out/short1-1974.mp4
npx remotion render Short2 out/short2-two-letters.mp4
npx remotion still Thumbnail out/thumbnail-50-years-late.png

# без субтитров
npx remotion render BlueDoor out/no-captions.mp4 --props='{"captions":false}'
```

Если Remotion не может скачать свой браузер, укажите локальный:
`REMOTION_BROWSER=/path/to/chrome-headless-shell npx remotion render …`

### Перегенерация звука

```bash
python -m venv venv && ./venv/bin/pip install kokoro-onnx soundfile numpy scipy
# модель Kokoro: kokoro-v1.0.onnx и voices-v1.0.bin из релизов thewh1teagle/kokoro-onnx
./venv/bin/python scripts/gen_vo.py <папка_с_моделью> --force   # голос + timing.json
./venv/bin/python scripts/gen_bed.py                             # музыка и эффекты
```

Шрифты (Fraunces, Nunito, Caveat) лежат в `public/fonts` и распространяются по лицензии SIL OFL.
