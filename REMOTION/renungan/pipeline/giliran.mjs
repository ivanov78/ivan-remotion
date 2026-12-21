import fs from "node:fs";
import { read, write } from "./audio.mjs";
import { inside, stages } from "./kontrol.mjs";
import { pending, outputs } from "./kreatif.mjs";

const names = [
  "Audio dan analisis",
  "Storyboard",
  "Visual",
  "Animasi dan pratinjau",
  "Evaluasi",
  "Master dan QC",
];
export function report(p, m, n, test, save = false) {
  const at = (rel) => inside(p, rel);
  const consult = n === 2 && pending(p, m);
  const choice =
    m.creative && n >= 2 && !consult
      ? read(at("consultation/keputusan-kreatif.json"))
      : null;
  const wait =
    consult &&
    m.creative.mode === "CONSULT" &&
    fs.existsSync(at("consultation/konsep.json"));
  const current = consult ? "1B" : n;
  const rows = stages.map(([role], i) => [
    i + 1,
    names[i],
    role === "Claude AI" ? "Claude Code" : role,
    i + 1 < n,
  ]);
  if (m.creative)
    rows.splice(1, 0, [
      "1B",
      "Konsultasi",
      wait ? "Pengguna" : "Codex",
      !!choice,
    ]);
  const next = rows.find((r) => r[0] === current);
  const last = rows.filter((r) => r[3]).at(-1);
  const receipt = n > 1 ? read(at("handoff/" + (n - 1) + ".json")) : null;
  const lines = [
    "# " + (test ? "SIMULASI • " : "") + "Renungan • " + m.id,
    "",
    m.creative
      ? [m.creative.mode, ...m.creative.formats.map((f) => f.key)].join(" · ")
      : "Episode lama",
    "",
    "| Tahap | Tugas | Penanggung jawab | Status |",
    "|---|---|---|---|",
    ...rows.map(
      ([i, label, owner, done]) =>
        "| " +
        [
          i,
          label,
          owner,
          done
            ? "Selesai"
            : i === current
              ? wait
                ? "Menunggu pilihan"
                : "Giliran sekarang"
              : "Menunggu",
        ].join(" | ") +
        " |",
    ),
    "",
  ];
  if (last) lines.push("## Selesai • " + last.slice(0, 3).join(" · "), "");
  if (receipt)
    lines.push(
      "Bukti tahap " +
        receipt.stage +
        " • pemeriksaan struktur lulus • " +
        receipt.at,
      "",
      ...Object.keys(receipt.files).map((f) => "- " + f),
      "",
      ...(receipt.pelaksana
        ? ["Dikerjakan oleh • " + receipt.pelaksana, ""]
        : []),
      "Catatan pelaksana • " + receipt.note,
      "",
    );
  if (choice) lines.push("Keputusan • " + choice.pilihan, "");
  if (!next)
    lines.push(
      "## Produksi lokal selesai",
      "Periksa final/qc.md dan final/kredit.md bersama master. Publikasi tetap keputusan pengguna.",
    );
  else if (wait)
    lines.push(
      "## Menunggu pilihan pengguna",
      "Baca consultation/konsep.json. Pilih A, B, C atau gabungkan unsur yang diinginkan. Codex mencatat keputusan lewat pilih ID sebelum Claude Code mulai.".replace(
        "pilih ID",
        "pilih " + m.id,
      ),
    );
  else {
    lines.push(
      "## Giliran " + next[2] + " • " + next[1],
      "",
      "Prompt siap salin",
      "",
      "~~~text",
      "Lanjutkan renungan aktif " +
        m.id +
        ". Dari KONTEN jalankan node REMOTION/renungan/pipeline.mjs lanjut " +
        m.id +
        (test ? " --uji" : "") +
        ".",
      "Kerjakan hanya tahap " +
        current +
        " (" +
        next[1] +
        ") bila giliran masih cocok. Jika berubah, laporkan status dan berhenti. Baca MULAI.md, brief tahap ini dan bukti handoff sebelumnya.",
      ...(consult
        ? [
            "Ikuti brief/KREATIF.md dan consultation/PROMPT-SARAN-AI.md. Dalam CONSULT tawarkan tiga konsep dan tunggu pilihan pengguna. Jangan mulai storyboard.",
          ]
        : [
            choice
              ? "Baca consultation/keputusan-kreatif.json dan konsep bila ada. Ukuran " +
                m.creative.formats.map((f) => f.key).join(", ") +
                "."
              : "Ikuti arahan episode.",
            "Keluaran: " +
              [...stages[n - 1].slice(2), ...outputs(m, n)].join(", ") +
              ".",
            "Jalankan cek lalu serah untuk ID dan tahap ini setelah hasil nyata tersedia. Catat pelaksana, uji dan batasannya.",
          ]),
      "Tampilkan laporan dan prompt giliran berikutnya bila tersedia. Jangan mengirim otomatis atau menerbitkan.",
      "~~~",
    );
  }
  const body = lines.join("\n");
  console.log(body);
  if (save) {
    const file = at("handoff/laporan-" + last[0] + ".md");
    if (!fs.existsSync(file)) write(file, body + "\n");
    console.log(
      "Dashboard terkini • node REMOTION/renungan/pipeline.mjs dashboard " +
        m.id +
        (test ? " --uji" : ""),
    );
  }
}
