import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
export const display = loadFraunces("normal", { weights: ["600", "800", "900"], subsets: ["latin"] }).fontFamily;
export const displayItalic = loadFraunces("italic", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
export const body = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] }).fontFamily;
