import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

export function pilihan(args) {
  const modes = [
    "NONE",
    "KEYWORDS",
    "KINETIC",
    "CINEMATIC",
    "SUBTITLE",
    "HYBRID",
    "CUSTOM",
  ];
  const values = (key) =>
    args
      .filter((a) => a.startsWith("--" + key + "="))
      .map((a) => a.slice(key.length + 3).trim());
  const teks = values("teks");
  const arah = values("arahan");
  const id = teks[0]?.toUpperCase();
  if (teks.length !== 1 || !modes.includes(id))
    throw Error("Pilih satu --teks=" + modes.join(" / "));
  if (arah.length > 1 || (id === "CUSTOM" && !arah[0]))
    throw Error("Berikan satu --arahan=... untuk teks khusus");
  const rest = args.filter((a) => !/^--(teks|arahan)=/.test(a));
  if (!values("mode").length && !arah[0]) rest.push("--mode=CONSULT");
  return [
    "mulai",
    ...rest,
    "--arahan=" + ["TEKS=" + id, arah[0]].filter(Boolean).join(". "),
  ];
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const cmd = pilihan(process.argv.slice(2));
    const run = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("../pipeline.mjs", import.meta.url)), ...cmd],
      { stdio: "inherit" },
    );
    if (run.error) throw run.error;
    process.exitCode = run.status ?? 1;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
