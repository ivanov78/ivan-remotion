// Catat siapa yang benar-benar mengerjakan satu tahap yang sudah diserahkan.
// node REMOTION/renungan/pipeline/pelaksana.mjs ID TAHAP "Claude Code"
// Sengaja terpisah: pipeline.mjs disidik di tiap proyek, mengubahnya mengunci episode lama.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const [id, tahap, ...nama] = process.argv.slice(2);
if (!id || !/^[1-6]$/.test(tahap) || !nama.length)
  throw Error('Pakai: pelaksana.mjs ID TAHAP "Nama"');
const file = path.join(root, "PROJECTS", id, "handoff", tahap + ".json");
const receipt = JSON.parse(fs.readFileSync(file, "utf8"));
receipt.pelaksana = nama.join(" ").trim();
fs.writeFileSync(file, JSON.stringify(receipt, null, 2) + "\n");
console.log("Tahap", tahap, "dikerjakan oleh", receipt.pelaksana);
