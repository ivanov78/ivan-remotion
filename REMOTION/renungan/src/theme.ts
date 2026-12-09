import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

export const lora = loadLora("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
}).fontFamily;
loadLora("italic", { weights: ["500", "600", "700"], subsets: ["latin"] });

export const dmSans = loadDMSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
}).fontFamily;

export const C = {
  ink: "#16130F",
  cream: "#F4EEE2",
  red: "#B8382A",
  yellow: "#E3A63A",
  marker: "#F1CF8A",
  green: "#2F6B4F",
  muted: "#6B6357",
  wood: "#C98A4E",
  oat: "#E6DCC9",
  white: "#FFFDF8",
};

/**
 * Area teks yang tidak tertutup tombol TikTok, Reels, dan Shorts:
 * x 120 sampai 780, y 288 sampai 1248 (kanvas 1080 x 1920).
 */
export const AMAN = { left: 120, width: 660, top: 290, bottom: 1248 };

export const FPS = 30;
export const msToFrame = (ms: number) => Math.round((ms * FPS) / 1000);
