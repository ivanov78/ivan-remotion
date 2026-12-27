// Pembuat adegan.json episode ini. Waktu (ms) memakai audio tahap 1; waktu dalam hiasan = detik sejak awal adegan.
const fs = require("fs");
const path = require("path");
const BAWAH = 1325;
const orang = (img, x, w, extra = {}) => ({ img, x, bawah: BAWAH, w, gerak: "napas", ...extra });
const svg = (file, x, y, w, mode, lapisan = "depan") => ({ file, x, y, w, mode, lapisan });
const T = (a, b, y, size, miring, teks) => `j-teks:${a}:${b}:${y}:${size}:${miring}:${teks}`;
const S = (startMs, latar, isi) => ({ persis: true, startMs, latar, tanpaTeks: true, bunyi: false, transisi: "j-panel", ...isi, hiasan: ["m-terang", ...(isi.hiasan ?? [])] });
const masuk = (dari) => [[0, dari, 0], [0.22, -Math.sign(dari) * 40, 0], [0.34, 0, 0]];

const adegan = [
  S(0, "teras.png", { transisi: "tanpa", pelaku: [orang("01.png", 540, 1060, { bawah: 1430, gerak: "getar", skala: [0.95, 1.08] })], kam: [1.02, 1.1],
    hiasan: ["j-garis:0:540:1000", T(0.05, 9, 260, 128, -3, "ADU PANGKAT|ANAK!")] }),
  S(2870, "teras.png", { benda: [svg("kopi-beku.svg", 540, 900, 820, "m-gigil")], tint: "rgba(90,170,255,0.45)",
    hiasan: [T(0.05, 9, 320, 130, 3, "KOPI SUDAH|DINGIN...")] }),
  S(4480, "sinar.png", { transisi: "tanpa", benda: [svg("termometer-gengsi.svg", 540, 1190, 900, "m-naik:1.15")], guncang: 1.15,
    hiasan: [T(0.05, 9, 300, 130, -4, "GENGSI MASIH|PANAS!")] }),
  S(6360, "teras.png", { pelaku: [orang("02.png", 540, 800, { jalur: masuk(-900) })],
    hiasan: [T(0.1, 1.75, 300, 120, -3, "ANAK SAYA|IMAM!"), T(1.85, 9, 300, 108, 3, "ORANG|MENUNDUK!"), "m-stempel:0.85:780:1000:-12:LEVEL 1|IMAM", "m-meter:0:1:0.9", "m-bungkuk:2.6"] }),
  S(11220, "sinar.png", { pelaku: [orang("02.png", 540, 800, { gerak: "getar", skala: [1, 1.1] })],
    hiasan: ["m-meter:1:1:0", T(0.1, 1.7, 320, 110, -2, "DIA DIPANGGIL..."), "j-ledak:1.75:9:540:400:300", "m-slam:2.0:9:300:220:-5:ROMO!"] }),
  S(13880, "teras.png", { transisi: "tanpa", guncang: 1.2,
    pelaku: [
      orang("03.png", 740, 590, { jalur: masuk(800) }),
      orang("06.png", 250, 540, { jalur: [[0, 0, 0, 0, 1.15], [1.1, 0, 0, 0, 1.15], [1.5, 0, 0, -6, 0.62]] }),
    ],
    hiasan: [T(0.05, 9, 300, 140, -4, "OH... BARU|ROMO?"), "m-meter:1:1:0"] }),
  S(16230, "sinar.png", { pelaku: [orang("04.png", 540, 440, { gerak: "diam", jalur: [[0, 0, 0], [1.2, 0, 0], [1.8, 0, -180]] })],
    benda: [svg("cincin.svg", 870, 760, 300, "m-kilau:2.0")],
    hiasan: [T(0.05, 2.0, 300, 130, -3, "ANAK SAYA|USKUP!"), T(2.1, 3.8, 290, 100, 3, "ORANG CIUM|CINCINNYA!"), "m-menara:1.2:540:400:180:9B3FC8", "m-stempel:1.5:240:840:-12:LEVEL 2|USKUP", "j-ledak:5.0:9:540:1200:330", "m-slam:5.05:9:1140:120:-4:YANG MULIA!", "m-meter:1:2:1.5"] }),
  S(22600, "sinar.png", { pelaku: [orang("05.png", 540, 520, { jalur: [[0, 0, 0], [0.5, 0, 0], [1.1, 0, -360]] })],
    benda: [svg("topi-kardinal.svg", 565, 300, 250, "m-turun:1.4:600"), svg("kacamata-hitam.svg", 590, 464, 240, "m-turun:2.7:800")],
    tint: "rgba(200,20,20,0.22)",
    hiasan: [T(0.05, 1.6, 1010, 120, -3, "ANAK SAYA|KARDINAL!"), "m-menara:0.5:540:470:360:E8261C", "m-stempel:1.6:880:820:12:LEVEL 3|KARDINAL", "m-slam:3.1:9:1080:150:-4:EMINENSI!", "m-meter:2:3:1.6"] }),
  S(26800, "sinar.png", { transisi: "tanpa", benda: [svg("asap-paus.svg", 540, 950, 820, "m-asap")],
    hiasan: [T(0.02, 9, 300, 140, 4, "BISA PILIH|PAUS!"), "m-meter:3:3:0"] }),
  S(28250, "teras.png", { pelaku: [orang("07.png", 520, 1060, { jalur: [[0, -1100, 0], [0.3, 40, 0], [0.45, 0, 0], [1.5, 0, 0], [2.4, 60, 0, 2, 1.06]] })],
    hiasan: ["m-laju:0", T(0.5, 9, 420, 110, 0, "...DAN ANAKMU?")] }),
  S(30730, "teras.png", { transisi: "tanpa", pelaku: [orang("08.png", 540, 640, { klip: "flow/08.mp4", skala: [1, 1.09] })],
    benda: [], hiasan: [T(1.1, 9, 320, 130, -3, "NYAM... NYAM...")] }),
  S(34320, "teras.png", { pelaku: [
      orang("09.png", 540, 1040, { klip: "flow/09.mp4", gerak: "getar", jalur: [[0, 0, 900], [1.15, 0, 900], [1.4, 0, 0]] }),
      orang("08.png", 540, 640, { jalur: [[0, 0, 0], [1.15, 0, 0], [1.4, 0, 1400]] }),
    ],
    hiasan: [T(0.05, 9, 290, 120, -3, "TIDAK PUNYA|GELAR."), "m-meter:3:0:0.5", "m-haha:1.35"] }),
  S(36650, "gereja.png", { pelaku: [orang("10.png", 480, 660, { gerak: "langkah", jalur: [[0, -900, 0], [0.5, -520, -30], [0.9, -300, 0], [1.3, -140, -30], [1.7, 0, 0]] })],
    benda: [svg("jam-telat.svg", 830, 760, 370, "m-jam")],
    hiasan: [T(0.1, 9, 290, 120, 3, "MISA SAJA|TERLAMBAT!"), "m-meter:0:0:0"] }),
  // kamera merayap dari kaki ke wajah
  S(39160, "sinetron.png", { pelaku: [{ img: "11.png", x: 590, bawah: 2250, w: 900, gerak: "diam", jalur: [[0, 0, -950], [0.6, 0, -950], [3.0, 0, 0]] }],
    hiasan: [T(0.05, 1.3, 290, 130, -3, "TAPI..."), "m-tinggi:1.3:9:235", "m-slam:2.35:9:1180:200:-6:GAGAH!"] }),
  S(42730, "sinetron.png", { transisi: "tanpa", pelaku: [orang("12.png", 540, 900, { bawah: 1590, klip: "flow/12.mp4", skala: [1, 1.12] })],
    benda: [svg("kelopak-mawar.svg", 540, 900, 760, "m-gugur", "belakang")],
    hiasan: ["m-sinetron", T(0.7, 9, 280, 110, -2, "BINTANG|SINETRON!")] }),
  S(45400, "pintu.png", { transisi: "j-pudar", tint: "rgba(30,10,40,0.3)", kam: [1, 1.22],
    pelaku: [{ img: "11.png", x: 540, bawah: 1420, w: 380, gerak: "diam", skala: [0.82, 1.3] }],
    hiasan: [T(0.05, 9, 290, 110, 0, "BEGITU DIA|MASUK GEREJA...")] }),
  S(47740, "gereja.png", { transisi: "tanpa", pelaku: [orang("13.png", 540, 1060, { bawah: 1240, jalur: masuk(1100) })],
    hiasan: ["m-laju:0", T(0.05, 9, 320, 130, -3, "SEMUA|PEREMPUAN...")] }),
  S(49300, "gereja.png", { pelaku: [orang("13.png", 540, 1060, { bawah: 1300, gerak: "getar", skala: [1, 1.08] })],
    hiasan: [T(0.02, 9, 320, 150, 3, "DARI OMK...")] }),
  S(50690, "gereja.png", { pelaku: [orang("14.png", 540, 1060, { gerak: "getar", jalur: masuk(-1100) })],
    hiasan: [T(0.02, 9, 320, 130, -3, "SAMPAI IBU-IBU|KOOR...")] }),
  S(51360, "gereja.png", { pelaku: [orang("15.png", 540, 940, { klip: "sekali/15.mp4", bawah: 1500, skala: [0.9, 1.1] })],
    hiasan: ["j-kilat:0", T(0.05, 9, 300, 140, 4, "OMA JUGA!")] }),
  // napas ditahan (jeda disisipkan di audio)
  S(52110, "sinar.png", { transisi: "tanpa", tint: "rgba(20,10,30,0.55)",
    pelaku: [orang("15.png", 540, 470, { gerak: "diam" }), orang("13.png", 540, 1000, { bawah: 1500, gerak: "diam" })],
    hiasan: ["j-sempit:0:2", T(0.05, 9, 340, 100, 0, "SERENTAK BILANG...")], kam: [1, 1.14] }),
  // Oh 53,40  My 54,14  God 55,02
  S(53400, "sinar.png", { transisi: "tanpa", guncang: 0,
    pelaku: [
      orang("13.png", 540, 1060, { bawah: 1560, gerak: "getar" }),
      orang("14.png", 480, 860, { bawah: 1180, gerak: "getar", jalur: [[0, -800, 0], [0.74, -800, 0], [0.9, 0, 0]] }),
      orang("18.png", 540, 640, { klip: "sekali/18.mp4", bawah: 1680, jalur: [[0, 900, 0], [1.6, 900, 0], [1.9, 0, 0]] }),
    ],
    hiasan: ["j-kilat:0", "j-garis:0:540:900", "m-jebol:1.62", "m-slam:0:9:290:240:-8:OH...", "m-slam:0.74:9:540:260:6:MY...", "j-ledak:1.62:9:540:930:470", "j-kilat:1.62", "m-slam:1.62:9:800:330:-6:GOD!!!"] }),
  S(56490, "teras.png", { pelaku: [orang("17.png", 540, 660, { skala: [0.92, 1.05] })],
    hiasan: [T(0.05, 9, 280, 100, -2, "ANAK SIAPA|PALING TINGGI?"), "m-pilih:1.6"] }),
  // ekor tanpa kata: mau jadi besan
  S(60060, "teras.png", { pelaku: [orang("16.png", 540, 1040, { bawah: 1200, gerak: "getar", jalur: [[0, -1100, 0], [0.4, 40, 0], [0.55, 0, 0], [1.6, 0, 0], [3, 60, 0]] }), orang("08.png", 850, 430, { bawah: 1660, klip: "flow/08.mp4" })],
    hiasan: ["m-laju:0", "j-garis:0.6:450:1100", T(0.6, 9, 320, 130, -3, "...JADI BESAN,|YUK?")] }),
];

const sfx = (id, dariMs, dur, berkas, lufs = -38) => (berkas ? { id, dariMs, dur, berkas: "bunyi/" + berkas, asal: ASAL[berkas], lufs } : { id, dariMs, dur });
const ASAL = JSON.parse(process.argv[2]);
const sfxTambah = [
  sfx("dum", 60, 600, "dum.wav"), sfx("angin", 2900, 1200), sfx("boing", 5630, 700, "boing.wav"),
  sfx("dum", 7210, 600, "dum.wav"), sfx("boing", 8800, 700, "boing.wav"), sfx("lonceng", 13230, 900),
  sfx("turun", 15180, 1100, "turun.wav"), sfx("dum", 17730, 600, "dum.wav"), sfx("kilau", 18230, 900), sfx("gong", 21280, 900),
  sfx("dum", 24200, 600, "dum.wav"), sfx("boing", 25300, 700, "boing.wav"), sfx("lonceng", 26850, 1200),
  sfx("sapuan", 28260, 500), sfx("turun", 34750, 1100, "turun.wav"), sfx("cerocos", 35750, 900, "cerocos.mp3"),
  sfx("langkah", 36800, 1500), sfx("kilau", 40500, 900), sfx("dum", 41500, 600, "dum.wav"), sfx("kilau", 43450, 1200),
  sfx("pintu", 45450, 1200), sfx("sapuan", 47740, 500), sfx("boing", 51360, 700, "boing.wav"),
  sfx("dum", 53400, 600, "dum.wav"), sfx("dum", 54140, 600, "dum.wav"), sfx("gong", 55020, 1300), sfx("boing", 55250, 700, "boing.wav"), sfx("dum", 56150, 600, "dum.wav"),
  sfx("titik", 58100, 500), sfx("titik", 58400, 500), sfx("titik", 58700, 500), sfx("titik", 59000, 500),
  sfx("boing", 60650, 700, "boing.wav"), sfx("jangkrik", 62300, 1500, "jangkrik.wav"),
];
const musik = (dariMs, keMs, lufs) => ({ id: "sukacita-1", musik: true, sesuaiBrief: true, lufs, dariMs, keMs });

fs.writeFileSync(path.join(__dirname, "adegan.json"), JSON.stringify({
  catatan: ["Dibuat oleh buat-adegan.cjs."],
  warna: { latar: "#140D0A", latar2: "#2A1C14", teks: "#FFFFFF", aksen: "#FFD400", bayang: "0 4px 12px rgba(0,0,0,0.9)" },
  teks: "kinetik",
  sisipJeda: { ms: 53350, tambah: 800 },
  ekorMs: 3500,
  kunciWarna: true,
  penutup: { nama: "Ivanovich", sub: "RD Frederik Ivan Haryanto", palet: 18 },
  sfxTambah,
  sfxLatar: [musik(0, 45400, -33), musik(55100, 60000, -34)],
  adegan,
}, null, 1));
