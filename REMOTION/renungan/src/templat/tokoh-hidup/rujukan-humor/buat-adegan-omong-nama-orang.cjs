// Pembuat adegan.json "Omong Nama Orang". Waktu (ms) memakai audio tahap 1; waktu dalam hiasan = detik sejak awal adegan.
const fs = require("fs");
const path = require("path");
const o = (img, x, bawah, w, extra = {}) => ({ img, x, bawah, w, gerak: "napas", ...extra });
const svg = (file, x, y, w, mode, lapisan = "depan") => ({ file, x, y, w, mode, lapisan });
const balon = (x, y, w, saat = 0.3) => svg("balon-kata.svg", x, y, w, "o-balon:" + saat);
const S = (startMs, latar, isi) => ({ persis: true, startMs, latar, tanpaTeks: true, bunyi: false, transisi: "tanpa", ...isi, hiasan: ["m-terang", ...(isi.hiasan ?? []), "o-kata:" + (isi.huruf ?? "92:290")] });
const masuk = (dari) => [[0, dari, 0], [0.22, -Math.sign(dari) * 40, 0], [0.34, 0, 0]];

const adegan = [
  S(0, "halaman.png", { kam: [1.02, 1.16],
    pelaku: [o("02.png", 900, 1240, 190, { gerak: "diam", jalur: [[0, 60, 0], [5, -200, 0]] }), o("01.png", 470, 1660, 980, { klip: "flow/01.mp4", skala: [1, 1.07] })],
    benda: [balon(830, 780, 250, 1.4)] }),
  S(5080, "halaman.png", { kam: [1.1, 1.02],
    pelaku: [o("02.png", 540, 1640, 560, { skala: [1.06, 0.9] })],
    hiasan: ["o-ekor"] }),
  S(8080, "dapur.png", { transisi: "o-balon", kam: [1, 1.09],
    pelaku: [o("03.png", 540, 1620, 1050, { jalur: masuk(-900) })],
    benda: [svg("asap-balon.svg", 190, 860, 420, "o-asap")] }),
  S(10800, "kios.png", { transisi: "o-balon", kam: [1, 1.09], pelaku: [o("04.png", 540, 1620, 1050)], benda: [balon(540, 800, 290, 0.35)] }),
  S(13120, "pesta.png", { transisi: "o-balon", kam: [1, 1.09], pelaku: [o("05.png", 540, 1640, 1040)], benda: [balon(540, 780, 370, 0.25)] }),
  S(14820, "ojek.png", { transisi: "o-balon", kam: [1.04, 1.12], pelaku: [o("06.png", 540, 1610, 1000, { jalur: masuk(900) })], benda: [balon(850, 760, 420, 0.3)] }),
  S(16190, "halaman.png", { transisi: "o-balon", kam: [1, 1.12],
    pelaku: [o("07.png", 540, 1650, 1020)],
    benda: [svg("lonceng.svg", 190, 830, 330, "o-lonceng:0.2"), balon(810, 800, 480, 1.3)] }),
  S(18800, "dapur.png", { transisi: "o-putih", tint: "rgba(20,10,30,0.55)", kam: [1.06, 1.2],
    pelaku: [o("08.png", 540, 1780, 930, { skala: [1, 1.05] })],
    benda: [balon(890, 1000, 150, 0.7)] }),
  S(20880, "dapur.png", { kam: [1.1, 1.16], guncang: 0.12,
    pelaku: [o("09.png", 500, 1800, 700, { klip: "sekali/09.mp4", gerak: "napas", jalur: [[0, 0, 60, 0, 0.86], [0.16, 0, -20, 0, 1.06], [0.3, 0, 0, 0, 1]] })],
    benda: [balon(850, 810, 330, 0.45)] }),
  // tambah sedikit (24430), tambah (25600), lagi sedikit (26070)
  S(22760, "kios.png", { transisi: "o-balon", kam: [1, 1.1],
    pelaku: [o("10.png", 540, 1620, 1060)],
    benda: [{ file: "balon-tumbuh.svg", x: 540, y: 700, w: 430, mode: "o-tumbuh:1.67:2.84:3.31", lapisan: "depan" }] }),
  S(27230, "kampung.png", { transisi: "o-gelap", kam: [1.22, 1],
    pelaku: [o("11.png", 540, 1620, 1050)],
    benda: [svg("awan-gosip.svg", 540, 800, 1000, "o-awan:0.1", "belakang")],
    hiasan: ["o-hujan:1.4"] }),
  S(31160, "kios.png", { transisi: "o-putih", kam: [1.02, 1.1],
    pelaku: [o("12.png", 520, 1700, 750, { klip: "flow/12.mp4", gerak: "napas" })],
    benda: [svg("balon-kata.svg", 850, 800, 300, "o-kempis:1.9")] }),
  // beban jatuh tepat di "malu" (37540)
  S(34600, "jalan.png", { transisi: "o-gelap", tint: "rgba(30,25,60,0.22)", kam: [1, 1.14],
    pelaku: [o("13.png", 540, 1700, 720, { klip: "flow/13.mp4", geserX: [-50, 40], gerak: "napas", jalur: [[0, 0, 0], [2.9, 0, 0], [3.2, 0, 34], [3.7, 0, 16]] })],
    benda: [{ ...svg("beban.svg", 370, 800, 700, "o-jatuh:2.65", "belakang"), geser: [70, 0] }] }),
  S(39000, "jalan.png", { tint: "rgba(30,25,60,0.28)", kam: [1.08, 1.2, 0, -60],
    pelaku: [o("14.png", 540, 1700, 600)],
    benda: [svg("beban.svg", 290, 860, 560, "o-jatuh:0", "belakang"), svg("beban.svg", 790, 1150, 330, "o-jatuh:0.7", "belakang")] }),
  S(41120, "altar.png", { transisi: "o-putih", kam: [1, 1.1],
    pelaku: [o("15.png", 540, 1640, 800, { jalur: [[0, 0, 200], [3.4, 0, 0]] })],
    benda: [svg("cahaya.svg", 540, 900, 1100, "o-cahaya", "belakang")] }),
  S(45440, "altar.png", { tint: "rgba(40,15,50,0.3)", kam: [1.1, 1.16], guncang: 0.08,
    pelaku: [o("16.png", 500, 1430, 1000, { jalur: [[0, -600, 0], [1.05, -600, 0], [1.3, 40, 0], [1.45, 0, 0]] })],
    benda: [svg("awan-gosip.svg", 860, 850, 460, "o-awan:0.9")],
    hiasan: ["o-retak:0.2"] }),
  // "sore kita bongkar" (50470)
  S(49000, "dapur.png", { transisi: "o-balon", kam: [1, 1.06],
    pelaku: [o("17.png", 540, 1740, 440)],
    benda: [svg("matahari-senja.svg", 540, 1100, 1150, "o-hari:1.4", "belakang")] }),
  S(54210, "halaman.png", { transisi: "o-putih", kam: [1.04, 1.18],
    pelaku: [o("18.png", 520, 1780, 690)],
    benda: [svg("balon-kata.svg", 850, 860, 420, "o-tahan")] }),
  // Mama ternyata berdiri tepat di belakang
  S(57520, "halaman.png", { kam: [1.16, 1], tint: "rgba(20,15,40,0.2)",
    pelaku: [o("19.png", 800, 1530, 265, { gerak: "diam", jalur: [[0, 0, 0]] }), o("18.png", 370, 1760, 580, { jalur: [[0, 180, 0], [1.2, 0, 0]] })] }),
  S(61120, "halaman.png", { kam: [1.06, 1.14],
    pelaku: [o("20.png", 500, 1760, 650, { klip: "sekali/20.mp4", gerak: "napas" })],
    benda: [svg("balon-kata.svg", 860, 840, 300, "o-kempis:1.7")] }),
];

const sfx = (id, dariMs, dur) => ({ id, dariMs, dur });
const sfxTambah = [
  sfx("ketuk", 1400, 500), sfx("sapuan", 7960, 500), sfx("sapuan", 10680, 500), sfx("sapuan", 13000, 500), sfx("sapuan", 14700, 500), sfx("sapuan", 16070, 500),
  sfx("lonceng", 16500, 1800), sfx("ketuk", 21300, 500), sfx("ketuk", 24430, 500), sfx("ketuk", 25600, 500), sfx("ketuk", 26070, 500),
  sfx("angin", 27230, 2600), sfx("gong", 37540, 1600), sfx("kilau", 41300, 1200), sfx("sapuan", 45500, 600), sfx("halaman", 48900, 600), sfx("burung", 49100, 1200),
  sfx("gong", 57620, 1400), sfx("angin", 62800, 900), sfx("kilau", 64300, 1200),
];
const musik = (id, dariMs, keMs, lufs) => ({ id, musik: true, sesuaiBrief: true, lufs, dariMs, keMs });

fs.writeFileSync(path.join(__dirname, "adegan.json"), JSON.stringify({
  catatan: ["Dibuat oleh buat-adegan.cjs."],
  warna: { latar: "#140D0A", latar2: "#2A1C14", teks: "#FFFFFF", aksen: "#FFD045", bayang: "0 4px 12px rgba(0,0,0,0.9)" },
  teks: "kinetik",
  kunciWarna: true,
  ekorMs: 2200,
  penutup: { nama: "Ivanovich", sub: "RD Frederik Ivan Haryanto", palet: 18 },
  sfxTambah,
  // musik berhenti saat pengungkapan (57,5 dtk), kembali lembut di ekor
  sfxLatar: [musik("harapan-4", 0, 34600, -34), musik("duka-2", 34600, 57300, -34), musik("harapan-4", 63200, 72000, -33)],
  adegan,
}, null, 1));
