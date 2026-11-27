# Промо-ролик «Шагомера»

Вертикальное видео 1080×1920, 30 fps, 29,5 с — для Telegram, Stories, Reels.
Готовый файл: [`shagomer-promo.mp4`](shagomer-promo.mp4).

Сделан на [Remotion](https://www.remotion.dev) (видео из React-кода).

## Сцены

| Файл | Что показывает |
|---|---|
| `src/scenes/HookScene.tsx` | «Ходите каждый день?» — кольцо заполняется до 10 000 шагов, «+1 балл» |
| `src/scenes/RewardScene.tsx` | 10 000 шагов = 1 балл, спонсор переводит деньги на карту |
| `src/scenes/AppScene.tsx` | Экран приложения в телефоне, уведомление «+1 балл!» |
| `src/scenes/HowScene.tsx` | Как это работает: установить → ходить → получать деньги |
| `src/scenes/TrustScene.tsx` | Без рекламы, без доступа к личным данным, открытый код, RU/UZ |
| `src/scenes/CtaScene.tsx` | Иконка, «Скачать бесплатно», «Ссылка — под видео» |

Сцены склеиваются с переходами в `src/Promo.tsx`.

## Изменить и пересобрать

```
cd video
npm i
npm run dev        # редактор Remotion Studio в браузере
npm run render     # → out/shagomer-promo.mp4
```

Музыка и звуки (`public/*.wav`) синтезированы скриптом `scripts/make_audio.py`
(нужен только numpy), шрифты Unbounded и Manrope (лицензия OFL) лежат в `public/`.
Чтобы заменить музыку, положите свой файл вместо `public/music.wav`.
