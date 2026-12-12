import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts are bundled locally (SIL Open Font License) so rendering needs no network.
const f = (family: string, file: string, weight: string, style = "normal") =>
  loadFont({ family, url: staticFile(`fonts/${file}.woff2`), weight, style });

f("Fraunces", "fraunces-latin-600-normal", "600");
f("Fraunces", "fraunces-latin-900-normal", "900");
f("Fraunces", "fraunces-latin-600-italic", "600", "italic");
f("Nunito", "nunito-latin-700-normal", "700");
f("Nunito", "nunito-latin-900-normal", "900");
f("Caveat", "caveat-latin-500-normal", "500");
f("Caveat", "caveat-latin-700-normal", "700");

export const TITLE = "Fraunces";
export const TITLE_I = "Fraunces";
export const BODY = "Nunito";
export const HAND = "Caveat";
