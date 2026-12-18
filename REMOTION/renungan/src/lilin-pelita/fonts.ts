import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
export const serif = loadCormorant("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
export const serifItalic = loadCormorant("italic", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
