// Pembuat adegan.json "Salah Masuk Kolekte". Waktu (ms) memakai audio tahap 1; waktu dalam hiasan = detik sejak awal adegan.
const fs = require("fs");
const path = require("path");
const orang = (img, x, w, extra = {}) => ({ img, x, bawah: 1540, w, gerak: "napas", ...extra });
const svg = (file, x, y, w, mode, lapisan = "depan") => ({ file, x, y, w, mode, lapisan });
const T = (a, b, y, size, miring, teks) => `j-teks:${a}:${b}:${y}:${size}:${miring}:${teks}`;
const S = (startMs, latar, isi) => ({ persis: true, startMs, latar, tanpaTeks: true, bunyi: false, transisi: "j-panel", ...isi, hiasan: ["m-terang", ...(isi.hiasan ?? [])] });
const masuk = (dari) => [[0, dari, 0], [0.22, -Math.sign(dari) * 40, 0], [0.34, 0, 0]];
const jatuh = (saat) => [[0, 0, -1800], [saat, 0, -1800], [saat + 0.18, 0, 22], [saat + 0.3, 0, -26], [saat + 0.42, 0, 8]];

const adegan = [
  // Bapak dermawan datang, kotak kolekte jatuh di depannya
  S(0, "halaman.png", { transisi: "tanpa",
    pelaku: [orang("01.png", 380, 700, { gerak: "getar", jalur: [[0, -800, 0], [0.4, -420, -34], [0.75, -240, 0], [1.1, -110, -34], [1.5, 0, 0]] }),
      { img: "03.png", x: 830, bawah: 1560, w: 380, gerak: "diam", jalur: jatuh(2.7) }],
    hiasan: [T(0.05, 1.55, 290, 130, -3, "HARI|MINGGU..."), "q-profil:1.6"] }),
  S(4200, "sinar.png", { transisi: "tanpa", pelaku: [orang("02.png", 540, 800, { skala: [0.96, 1.06] })],
    benda: [svg("uang-abu.svg", 900, 1220, 250, "q-abu:0.5")],
    hiasan: ["q-suci", T(0.05, 9, 290, 120, -3, "SAYA KASIH|RP2.000 SAJA."), "q-meter:0.8"] }),
  S(6720, "dalam.png", { kam: [1, 1.12], tint: "rgba(20,20,50,0.35)",
    pelaku: [orang("03.png", 540, 760, { gerak: "diam" })],
    benda: [svg("uang-merah.svg", 540, 720, 420, "q-jatuh:1.55")],
    hiasan: [T(0.05, 9, 290, 110, -2, "SESUDAH|UANGNYA MASUK...")] }),
  S(8350, "dalam.png", { transisi: "tanpa", kam: [1.05, 1.15], pelaku: [orang("04.png", 540, 820, { skala: [1, 1.12] })],
    hiasan: [T(0.05, 0.75, 290, 140, -3, "BARU DIA|LIHAT..."), T(0.8, 9, 290, 112, 3, "LHO?! 2.000-NYA|MASIH ADA??")] }),
  S(9740, "sinar.png", { transisi: "tanpa", guncang: 0.12,
    pelaku: [orang("05.png", 540, 520, { gerak: "getar", skala: [1, 1.14] })],
    hiasan: ["q-slot:1.5", "j-kilat:1.5", "j-garis:1.5:540:1200", "m-slam:2.3:9:1490:150:-5:ADUHHH!!!"] }),
  S(13280, "dalam.png", { transisi: "tanpa", tint: "rgba(40,30,90,0.45)",
    pelaku: [orang("06.png", 480, 800, { gerak: "getar" }),
      { img: "22.png", x: 790, bawah: 1150, w: 270, gerak: "napas", jalur: [[0, -260, 420], [0.3, -260, 420], [0.9, -40, 40], [1.5, 20, -180]] }],
    hiasan: ["j-kilat:0", T(0.05, 9, 290, 170, -4, "MATI SAYA!")] }),
  S(14860, "sinar.png", { transisi: "tanpa", guncang: 0.14,
    pelaku: [orang("08.png", 500, 880, { gerak: "getar", klip: "flow/08.mp4", jalur: masuk(-1100), skala: [0.95, 1.08] }),
      { img: "21.png", x: 870, bawah: 1600, w: 340, gerak: "getar", jalur: [[0, 700, 0], [0.5, 0, 0], [0.7, -20, -40], [1.0, 0, 0], [1.25, 30, -60], [1.75, 800, -900]] }],
    hiasan: [T(0.05, 9, 290, 126, 3, "ITU UANG|BELI BERAS!!")] }),
  S(16600, "dalam.png", { pelaku: [orang("10.png", 540, 760, { gerak: "diam" })],
    benda: [svg("jam-dinding.svg", 880, 830, 260, "q-jam")],
    hiasan: ["q-khusyuk:1.2", T(0.3, 9, 1600, 80, 0, "SEPANJANG MISA...")] }),
  S(18300, "dalam.png", { transisi: "tanpa", guncang: 0.05, tint: "rgba(90,20,20,0.25)",
    pelaku: [orang("09.png", 500, 780, { gerak: "getar", klip: "flow/09.mp4" })],
    benda: [svg("detak-jantung.svg", 850, 800, 390, "q-detak"), svg("keringat.svg", 140, 880, 270, "m-tetes")],
    hiasan: [T(0.05, 9, 290, 140, -3, "TIDAK|TENANG!!!")] }),
  S(19820, "teras.png", { pelaku: [orang("11.png", 560, 720, { jalur: [[0, -900, 0], [0.4, -460, -26], [0.8, -260, 0], [1.2, -80, -26], [1.6, 60, 0]] })],
    benda: [svg("kaca-pembesar.svg", 790, 900, 330, "q-kaca")],
    hiasan: [T(0.05, 9, 290, 120, -2, "MISI: CARI|KOSTER")] }),
  S(21420, "teras.png", { transisi: "tanpa", kam: [1, 1.1], pelaku: [orang("12.png", 540, 260, { gerak: "diam" })],
    hiasan: ["j-kilat:0", "q-nama:0.3"] }),
  S(24120, "teras.png", { pelaku: [orang("13.png", 350, 660, { jalur: masuk(-900) }), orang("12.png", 870, 270, { gerak: "diam" })],
    benda: [svg("uang-abu.svg", 620, 1440, 230, "q-abu:1.2")],
    hiasan: [T(0.05, 1.2, 290, 150, -3, "KOSTER..."), T(1.25, 9, 290, 110, 2, "UANG SAYA|TADI SALAH.")] }),
  S(27000, "teras.png", { transisi: "tanpa", pelaku: [orang("13.png", 540, 660, { klip: "flow/13.mp4", skala: [1, 1.12] })],
    hiasan: ["q-retur:0.1", "m-slam:1.2:9:1520:130:-4:BISA TUKAR? 🥺"] }),
  S(29630, "teras.png", { kam: [1, 1.12], pelaku: [orang("14.png", 540, 590, { gerak: "diam", klip: "flow/14.mp4" })],
    hiasan: [T(0.05, 0.9, 290, 170, -3, "BAPAK..."), T(1.0, 9, 290, 104, 2, "UANG YANG SUDAH|MASUK KOTAK ITU...")] }),
  S(32250, "surga.png", { transisi: "j-pudar", kam: [1, 1.1],
    pelaku: [{ img: "17.png", x: 540, bawah: 1600, w: 620, gerak: "napas", klip: "flow/17.mp4", jalur: [[0, 0, 900], [0.5, 0, 900], [1.1, 0, -30], [1.35, 0, 0]] }],
    benda: [svg("awan-surga.svg", 540, 1420, 1150, "q-awan", "belakang"), svg("uang-merah.svg", 540, 1300, 460, "q-naik:0.05", "belakang")],
    hiasan: [T(0.05, 9, 290, 130, -3, "SUDAH MASUK|SURGA. 😇")] }),
  // jeda 0,9 dtk disisipkan di 35,65 dtk: stempel lalu jangkrik
  S(33960, "sinar.png", { transisi: "tanpa", pelaku: [orang("16.png", 540, 620, { gerak: "getar" })],
    hiasan: ["q-notif:0", "m-stempel:1.05:540:760:-10:TIDAK BISA|DITARIK!", T(1.85, 9, 1620, 90, 0, "KRIK... KRIK...")] }),
  S(35680, "teras.png", { pelaku: [orang("18.png", 540, 780, { skala: [1, 1.12] })],
    benda: [svg("lampu-ide.svg", 850, 720, 330, "q-lampu:0.6")],
    hiasan: [T(0.05, 1.1, 290, 180, -4, "HAH..."), T(1.15, 9, 290, 120, 2, "KALAU|BEGITU...")] }),
  S(37850, "teras.png", { transisi: "tanpa", guncang: 0.12,
    pelaku: [orang("18.png", 310, 560), orang("19.png", 800, 450, { gerak: "getar", jalur: [[0, 700, 0], [0.7, 700, 0], [0.95, 0, 0]] })],
    hiasan: [T(0.05, 9, 290, 120, -3, "CATAT SAJA|SEBAGAI..."), "j-ledak:1.05:9:540:1640:230", "m-slam:1.05:9:1550:170:-6:CICILAN!!"] }),
  S(40980, "sinar.png", { transisi: "tanpa", pelaku: [orang("20.png", 540, 500, { bawah: 1640, jalur: masuk(900) })],
    hiasan: ["q-hitung:0.1", "m-slam:1.35:9:1560:110:-4:SAYA LIBUR ISI!"] }),
  S(42800, "halaman.png", { transisi: "tanpa", pelaku: [orang("20.png", 420, 600, { gerak: "getar", jalur: [[0, -300, 0], [2.0, 120, 0]] })],
    benda: [svg("gembok-rantai.svg", 850, 1350, 340, "q-gembok:0.6"), svg("kalender.svg", 900, 900, 300, "m-hati:0")],
    hiasan: ["q-minggu:0.05"] }),
  // ekor tanpa suara: minggu depan
  S(45300, "dalam.png", { pelaku: [orang("10.png", 450, 700, { gerak: "diam" }),
      { img: "03.png", x: 880, bawah: 1600, w: 360, gerak: "diam", jalur: [[0, 700, 0], [0.5, 700, 0], [1.0, 0, 0]] },
      { img: "17.png", x: 880, bawah: 980, w: 330, gerak: "napas", klip: "flow/17.mp4", jalur: [[0, 500, 0], [1.6, 500, 0], [2.0, 0, 0]] }],
    hiasan: [T(0.05, 1.15, 290, 130, -3, "MINGGU|DEPAN..."), T(1.25, 9, 290, 120, 2, "“SUDAH LUNAS,|TUHAN.”")] }),
];

const ASAL = JSON.parse(process.argv[2]);
const sfx = (id, dariMs, dur, berkas, lufs = -38) => (berkas ? { id, dariMs, dur, berkas: "bunyi/" + berkas, asal: ASAL[berkas], lufs } : { id, dariMs, dur });
const b = (t) => sfx("boing", t, 700, "boing.wav");
const d = (t) => sfx("dum", t, 600, "dum.wav");
const sfxTambah = [
  sfx("lonceng", 60, 1600), sfx("langkah", 300, 1400), b(1650), d(2850),
  sfx("kilau", 4250, 900), sfx("surga", 4700, 1400, "surga.wav"), sfx("turun", 6750, 1100, "turun.wav"), b(9150),
  sfx("slot", 10250, 1000, "slot.wav"), d(11250), sfx("gong", 11300, 900), sfx("surga", 13700, 1400, "surga.wav"),
  b(14900), sfx("sapuan", 16100, 500), sfx("detak", 18350, 1400, "detak.wav"), sfx("langkah", 19900, 1400),
  d(21720), b(25350), d(27100), sfx("surga", 32300, 1400, "surga.wav"), sfx("kilau", 33400, 900),
  d(35010), sfx("krik", 35800, 1100, "krik.wav"), b(36300), sfx("kilau", 36350, 900), d(38900),
  sfx("slot", 41050, 900, "slot.wav"), sfx("sapuan", 42850, 500), sfx("kilau", 43750, 900), d(46300), b(47300),
];
const musik = (id, dariMs, keMs, lufs) => ({ id, musik: true, sesuaiBrief: true, lufs, dariMs, keMs });

fs.writeFileSync(path.join(__dirname, "adegan.json"), JSON.stringify({
  catatan: ["Dibuat oleh buat-adegan.cjs."],
  warna: { latar: "#140D0A", latar2: "#2A1C14", teks: "#FFFFFF", aksen: "#FFD400", bayang: "0 4px 12px rgba(0,0,0,0.9)" },
  teks: "kinetik",
  sisipJeda: { ms: 35650, tambah: 900 },
  ekorMs: 4300,
  kunciWarna: true,
  penutup: { nama: "Ivanovich", sub: "RD Frederik Ivan Haryanto", palet: 18 },
  sfxTambah,
  sfxLatar: [musik("sukacita-1", 0, 16600, -33), musik("harapan-4", 16600, 29630, -33), musik("sukacita-1", 36000, 47500, -33)],
  adegan,
}, null, 1));
