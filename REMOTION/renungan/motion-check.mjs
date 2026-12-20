// Catat kondisi awal, termasuk perubahan lokal yang belum masuk Git.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const [mode, id, ...allowed] = process.argv.slice(2);
if (!["mulai", "cek"].includes(mode) || !/^[a-z0-9-]+$/.test(id ?? ""))
  throw Error(
    "node motion-check.mjs mulai|cek nama-tugas [src/berkas.tsx ...]",
  );
const file = "out/motion-check/" + id + ".json";
function list(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = dir + "/" + e.name;
    return e.isDirectory() ? list(p) : e.isFile() ? [p] : [];
  });
}
const files = [
  ...list("src"),
  "package.json",
  "package-lock.json",
  "remotion.config.ts",
  "tsconfig.json",
];
const hashes = Object.fromEntries(
  files.map((p) => [
    p,
    createHash("sha256").update(fs.readFileSync(p)).digest("hex"),
  ]),
);
if (mode === "mulai") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ allowed, hashes }, null, 2), {
    flag: "wx",
  });
  console.log("Kondisi awal tersimpan", file, "Izin perubahan", allowed);
} else {
  const before = JSON.parse(fs.readFileSync(file, "utf8"));
  const delta = [...new Set([...Object.keys(before.hashes), ...files])].filter(
    (p) => hashes[p] !== before.hashes[p],
  );
  const outside = delta.filter((p) => !before.allowed.includes(p));
  console.log("Perubahan", delta);
  if (outside.length) {
    console.error(
      "Periksa perubahan di luar tugas. Jangan pulihkan otomatis.",
      outside,
    );
    process.exitCode = 1;
  } else console.log("Tidak ada perubahan di luar daftar tugas.");
}
