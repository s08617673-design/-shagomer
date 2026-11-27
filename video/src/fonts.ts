import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Шрифты лежат в public/, чтобы рендер не зависел от сети.
// Оба файла — вариативные: один файл покрывает все начертания.
const CYRILLIC = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

export const display = "Unbounded";
export const body = "Manrope";

loadFont({ family: display, url: staticFile("Unbounded-cyr.woff2"), weight: "200 900", unicodeRange: CYRILLIC });
loadFont({ family: display, url: staticFile("Unbounded-lat.woff2"), weight: "200 900", unicodeRange: LATIN });
loadFont({ family: body, url: staticFile("Manrope-cyr.woff2"), weight: "200 800", unicodeRange: CYRILLIC });
loadFont({ family: body, url: staticFile("Manrope-lat.woff2"), weight: "200 800", unicodeRange: LATIN });

/** 10000 → «10 000» (неразрывный пробел, как в приложении) */
export const fmt = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
