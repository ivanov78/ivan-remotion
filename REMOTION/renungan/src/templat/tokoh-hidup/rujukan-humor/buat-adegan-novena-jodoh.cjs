// Pembuat adegan.json "Novena Jodoh". Waktu (ms) memakai audio tahap 1; waktu dalam hiasan = detik sejak awal adegan.
const fs = require("fs");
const path = require("path");
const orang = (img, x, w, extra = {}) => ({ img, x, bawah: 1560, w, gerak: "napas", ...extra });
const svg = (file, x, y, w, mode, lapisan = "depan") => ({ file, x, y, w, mode, lapisan });
const lilin = (mode, x = 870, y = 1450, w = 330) => svg("lilin.svg", x, y, w, mode);
const T = (a, b, y, size, miring, teks) => `j-teks:${a}:${b}:${y}:${size}:${miring}:${teks}`;
const S = (startMs, latar, isi) => ({ persis: true, startMs, latar, tanpaTeks: true, bunyi: false, transisi: "j-panel", ...isi, hiasan: ["m-terang", ...(isi.hiasan ?? [])] });
const masuk = (dari) => [[0, dari, 0], [0.22, -Math.sign(dari) * 40, 0], [0.34, 0, 0]];

const adegan = [
  S(0, "kamar.png", { transisi: "tanpa", kam: [1, 1.12],
    pelaku: [orang("01.png", 470, 540)],
    benda: [lilin("n-lilin"), svg("cicak.svg", 880, 760, 230, "n-cicak:-60")],
    hiasan: [T(0.05, 2.7, 290, 110, -3, "NOVENA MINTA|JODOH,"), T(2.8, 9, 290, 110, 3, "JAWABANNYA...")] }),
  S(5500, "kamar.png", { transisi: "tanpa", pelaku: [orang("02.png", 540, 640, { jalur: masuk(-900), skala: [1, 1.08] })],
    benda: [svg("kalender.svg", 190, 1330, 320, "n-kalender"), lilin("n-habis:2.2", 900)],
    hiasan: ["n-absen:0.15", "m-stempel:1.5:540:1330:-8:TIDAK PERNAH|BOLONG!"] }),
  S(8000, "kamar.png", { pelaku: [orang("03.png", 540, 690, { bawah: 1640 })],
    hiasan: [T(0.3, 9, 290, 150, -3, "TUHAN...")] }),
  S(9380, "kamar.png", { transisi: "tanpa", kam: [1.08, 1.2], pelaku: [orang("04.png", 540, 670, { bawah: 1640, skala: [1, 1.08] })],
    hiasan: [T(0.05, 9, 290, 112, 2, "SAYA TIDAK MINTA|MACAM-MACAM.")] }),
  S(11580, "sinar.png", { pelaku: [orang("05.png", 540, 370, { gerak: "getar", skala: [1, 1.08] })],
    hiasan: ["n-syarat:0.65:1.25:1.99:2.44:3.45"] }),
  S(15500, "kamar-malam.png", { transisi: "j-pudar", kam: [1, 1.08],
    pelaku: [orang("07.png", 470, 500, { gerak: "napas", klip: "flow/07.mp4", jalur: [[0, 0, 0], [1.2, 0, 14], [1.7, 0, -4], [2.4, 0, 30], [2.9, 0, 0]] })],
    benda: [lilin("n-habis:2.0"), svg("cicak.svg", 870, 780, 220, "n-cicak:-40")],
    hiasan: [T(0.05, 1.5, 290, 130, -3, "SESUDAH|SEMBILAN HARI..."), T(1.9, 9, 290, 150, 4, "ZZZ...")] }),
  S(17830, "kamar-malam.png", { transisi: "tanpa", guncang: 0.14,
    pelaku: [orang("08.png", 500, 440, { gerak: "getar", jalur: [[0, 0, 0], [0.16, 0, -150], [0.4, 0, 0]] })],
    benda: [svg("cahaya.svg", 540, 620, 1100, "n-cahaya:0", "belakang"), lilin("n-lilin"), svg("cicak.svg", 870, 780, 220, "n-cicak:0:0.05")],
    hiasan: ["j-kilat:0", T(0.1, 9, 290, 120, -2, "IA MENDENGAR|SUARA...")] }),
  S(19300, "kamar-malam.png", { transisi: "tanpa", kam: [1, 1.14],
    pelaku: [orang("09.png", 540, 450)],
    benda: [svg("cahaya.svg", 540, 620, 1100, "n-cahaya:0", "belakang"), lilin("n-lilin")],
    hiasan: [T(0.05, 0.95, 290, 130, -2, "“ANAKKU...”"), "n-cari:1.0"] }),
  // "cuma satu" diucapkan 2,7 dtk sesudah awal bagian ini
  S(21600, "kamar-malam.png", { transisi: "tanpa", kam: [1.14, 1.2],
    pelaku: [orang("09.png", 540, 470, { skala: [1, 1.1] })],
    benda: [svg("cahaya.svg", 540, 620, 1100, "n-cahaya:0", "belakang")],
    hiasan: [T(0.05, 9, 290, 120, -3, "“YANG BEGITU|CUMA SATU.”")] }),
  S(23000, "khayal.png", { pelaku: [orang("10.png", 440, 620, { klip: "flow/10.mp4", jalur: [[0, 0, 500], [0.2, 0, -90], [0.42, 0, 0]] })],
    benda: [svg("hati.svg", 900, 1250, 330, "n-hati"), svg("hati.svg", 130, 1000, 250, "n-hati")],
    hiasan: ["j-kilat:0", T(0.05, 9, 290, 140, 3, "SIAPA,|TUHAN?!")] }),
  // hening diperpanjang: 24,3 dtk disisipi 1,7 dtk (dalam waktu tayang adegan ini)
  S(24150, "khayal.png", { transisi: "tanpa", kam: [1, 1.14],
    pelaku: [orang("11.png", 330, 560, { klip: "flow/11.mp4", gerak: "napas" })],
    benda: [svg("jangkrik.svg", 900, 1420, 270, "n-jangkrik:0.5")],
    hiasan: ["n-khayal:0.15:760:780", T(0.6, 9, 1360, 86, 0, "krik... krik...")] }),
  // pastor muncul tepat saat diucapkan (25,15 dtk + 1,7)
  S(24430, "sinar.png", { transisi: "tanpa", guncang: 0.12,
    pelaku: [orang("13.png", 540, 620, { klip: "flow/13.mp4", gerak: "napas", skala: [1.1, 1] })],
    hiasan: ["j-kilat:0", "j-garis:0:540:1100", T(0.02, 9, 290, 130, -3, "SUDAH JADI|PASTOR.")] }),
  S(26210, "kamar.png", { pelaku: [orang("12.png", 540, 740, { gerak: "getar" })],
    benda: [svg("hati-retak.svg", 870, 1340, 320, "n-retak:0.5"), lilin("n-padam:0.7", 190, 1420, 300)],
    hiasan: [T(0.1, 9, 290, 150, -3, "ADUH,|TUHAN...")] }),
  S(27260, "kamar.png", { transisi: "tanpa", tint: "rgba(30,40,90,0.3)", pelaku: [orang("14.png", 540, 760, { klip: "flow/14.mp4", gerak: "getar" })],
    benda: [lilin("n-padam:0", 900, 1430, 270)],
    hiasan: [] }),
  // ekor tanpa suara
  S(29231, "kamar.png", { pelaku: [orang("15.png", 470, 640, { gerak: "getar", jalur: masuk(-900) })],
    hiasan: ["n-baru:0.35"] }),
  S(31600, "sinar.png", { transisi: "j-pudar", pelaku: [orang("16.png", 540, 640, { gerak: "napas", skala: [0.96, 1.08] })],
    benda: [svg("hati.svg", 900, 1200, 300, "n-hati")],
    hiasan: [T(0.1, 9, 290, 110, -2, "SEMANGAT YA,|ANAKKU!")] }),
];

const ASAL = JSON.parse(process.argv[2]);
const sfx = (id, dariMs, dur, berkas, lufs = -38) => (berkas ? { id, dariMs, dur, berkas: "bunyi/" + berkas, asal: ASAL[berkas], lufs } : { id, dariMs, dur });
const b = (t) => sfx("boing", t, 700, "boing.wav");
const d = (t) => sfx("dum", t, 600, "dum.wav");
const sfxTambah = [
  sfx("lonceng", 60, 1600), sfx("slot", 5700, 1000, "slot.wav"), d(7000), b(10100),
  b(12230), b(12830), b(13570), b(14020), d(15030), sfx("lonceng", 17830, 1500), b(17900),
  sfx("surga", 19320, 1400, "surga.wav"), sfx("slot", 20300, 900, "slot.wav"), sfx("kilau", 21350, 900),
  b(23050), sfx("kilau", 23300, 900), sfx("krik", 24290, 1100, "krik.wav"),
  d(24430), sfx("gong", 24440, 1200), sfx("turun", 27260, 1100, "turun.wav"), sfx("kilau", 29600, 900), sfx("surga", 31600, 1400, "surga.wav"),
];
const musik = (id, dariMs, keMs, lufs) => ({ id, musik: true, sesuaiBrief: true, lufs, dariMs, keMs });

fs.writeFileSync(path.join(__dirname, "adegan.json"), JSON.stringify({
  catatan: ["Dibuat oleh buat-adegan.cjs."],
  warna: { latar: "#140D0A", latar2: "#2A1C14", teks: "#FFFFFF", aksen: "#FFD400", bayang: "0 4px 12px rgba(0,0,0,0.9)" },
  teks: "kinetik",
  // semua waktu memakai audio asli; yang >= 24300 digeser otomatis oleh tokoh-hidup.mjs
  ekorMs: 4700,
  sisipJeda: { ms: 24300, tambah: 1700 },
  kunciWarna: true,
  penutup: { nama: "Ivanovich", sub: "RD Frederik Ivan Haryanto", palet: 18 },
  sfxTambah,
  sfxLatar: [musik("harapan-4", 0, 23000, -33), musik("sukacita-1", 24600, 33900, -33)],
  adegan,
}, null, 1));
