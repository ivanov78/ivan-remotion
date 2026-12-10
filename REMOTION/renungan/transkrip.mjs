// Pakai: node transkrip.mjs public/video.mp4
// Hasil: src/transkrip.json, atau berkas ke-2 bila disebut:
//   node transkrip.mjs public/video.mp4 src/transkrip-lain.json
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

const input = process.argv[2];
if (!input) throw new Error("Sebutkan file: node transkrip.mjs public/video.mp4");

const to = path.join(process.cwd(), "whisper.cpp");
const version = "1.5.5";
const model = "medium";
const wav = path.join(to, "..", "audio-16k.wav");

await installWhisperCpp({ to, version });
await downloadWhisperModel({ model, folder: to });

execFileSync(
  process.execPath,
  [
    "node_modules/@remotion/cli/remotion-cli.js",
    "ffmpeg", "-y", "-i", input, "-ar", "16000", "-ac", "1", wav,
  ],
  { stdio: "inherit" },
);

const output = await transcribe({
  model,
  whisperPath: to,
  whisperCppVersion: version,
  inputPath: wav,
  language: "id",
  tokenLevelTimestamps: true,
});

const { captions } = toCaptions({ whisperCppOutput: output });
fs.writeFileSync(process.argv[3] ?? "src/transkrip.json", JSON.stringify(captions, null, 2));
fs.rmSync(wav);
console.log(captions.map((c) => `${c.startMs}\t${c.endMs}\t${c.text}`).join("\n"));
