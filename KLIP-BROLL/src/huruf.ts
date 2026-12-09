import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";

export const dmSans = loadDMSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
}).fontFamily;
