// Pembuat adegan.json "Kasih Umat". Waktu (ms) memakai audio tahap 1; waktu dalam hiasan = detik sejak awal adegan.
const fs = require("fs");
const path = require("path");
const orang = (img, x, w, extra = {}) => ({ img, x, bawah: 1520, w, gerak: "napas", ...extra });
const svg = (file, x, y, w, mode, lapisan = "depan") => ({ file, x, y, w, mode, lapisan });
const T = (a, b, y, size, miring, teks) => `j-teks:${a}:${b}:${y}:${size}:${miring}:${teks}`;
const S = (startMs, latar, isi) => ({ persis: true, startMs, latar, tanpaTeks: true, bunyi: false, transisi: "j-panel", ...isi, hiasan: ["m-terang", ...(isi.hiasan ?? [])] });
const masuk = (dari) => [[0, dari, 0], [0.22, -Math.sign(dari) * 40, 0], [0.34, 0, 0]];
// motor dan barang: barang jatuh dari atas lalu memantul; motor amblas saat tertimpa
const jatuh = (saat) => [[0, 0, -1800], [saat, 0, -1800], [saat + 0.18, 0, 22], [saat + 0.3, 0, -26], [saat + 0.42, 0, 8]];
const amblas = (saat) => [[0, 0, 0], [saat + 0.14, 0, 0], [saat + 0.22, 0, 42], [saat + 0.36, 0, -18], [saat + 0.5, 0, 16]];
const motor = (jalur) => ({ img: "17.png", x: 560, bawah: 1540, w: 900, gerak: "diam", jalur });
const pisang = (extra = {}) => ({ img: "18.png", x: 210, bawah: 1370, w: 250, gerak: "diam", ...extra });
const karung = (extra = {}) => ({ img: "19.png", x: 420, bawah: 1200, w: 330, gerak: "diam", ...extra });
const ayam = (extra = {}) => ({ img: "20.png", x: 620, bawah: 1000, w: 300, gerak: "getar", ...extra });

const adegan = [
  S(0, "gereja.png", { transisi: "tanpa",
    pelaku: [{ ...motor(undefined), x: 730, w: 700 }, orang("01.png", 310, 600, { bawah: 1560, gerak: "getar", jalur: [[0, -700, 0], [0.4, -380, -34], [0.75, -220, 0], [1.1, -110, -34], [1.5, 0, 0]] })],
    benda: [svg("lonceng-gereja.svg", 850, 760, 340, "m-lonceng")],
    hiasan: [T(0.05, 1.45, 290, 130, -3, "SELESAI|MISA..."), T(1.55, 9, 290, 130, 3, "PULANG,|AH~")] }),
  S(2640, "gereja.png", { transisi: "tanpa", pelaku: [orang("02.png", 560, 780, { jalur: masuk(1100) })],
    hiasan: ["m-laju:0", T(0.3, 9, 290, 120, -3, "DATANG SEORANG|MAMA...")] }),
  S(4280, "gereja.png", { transisi: "tanpa", pelaku: [orang("02.png", 510, 760, { gerak: "getar", skala: [1, 1.1] })],
    hiasan: [T(0.05, 1.3, 290, 120, -2, "ROMO, INI|PISANG..."), "j-ledak:1.37:9:540:1500:340", "m-slam:1.37:9:1390:190:-6:SEDIKIT.", "j-garis:1.37:540:1100"] }),
  S(6680, "gereja.png", { pelaku: [orang("03.png", 540, 860, { gerak: "getar" })],
    hiasan: [T(0.05, 0.95, 290, 140, -3, "ADUH, MAMA..."), T(1.0, 9, 290, 124, 3, "TIDAK USAH|REPOT!")] }),
  S(9440, "gereja.png", { pelaku: [orang("04.png", 540, 560, { skala: [1, 1.12] })],
    hiasan: ["m-cuaca:0.05:1.1:CERAH:E09A00", "m-cuaca:1.15:9:BERAWAN...:5A6B7A"] }),
  S(11600, "gereja.png", { transisi: "tanpa", tint: "rgba(30,40,80,0.55)", pelaku: [orang("04.png", 540, 560, { gerak: "getar", skala: [1.05, 1.15] })],
    benda: [svg("awan-mendung.svg", 540, 620, 440, "m-awan:0")],
    hiasan: ["m-cuaca:0:9:MENDUNG:3A4A66", "j-kilat:0"] }),
  S(12790, "gereja.png", { transisi: "tanpa", tint: "rgba(20,30,70,0.6)", guncang: 0.1,
    pelaku: [orang("05.png", 540, 1040, { gerak: "getar", klip: "flow/05.mp4" })],
    benda: [svg("awan-mendung.svg", 200, 640, 390, "m-awan:0"), svg("awan-mendung.svg", 890, 620, 370, "m-awan:0.15")],
    hiasan: ["j-kilat:0", "m-cuaca:0:9:HUJAN LEBAT!:1F5FC8"] }),
  S(14280, "sinar.png", { transisi: "tanpa", guncang: 0.1,
    pelaku: [orang("06.png", 540, 810, { gerak: "getar", klip: "flow/06.mp4", skala: [0.95, 1.08] })],
    benda: [svg("keringat.svg", 120, 860, 260, "m-tetes"), svg("keringat.svg", 970, 820, 250, "m-tetes")],
    hiasan: [T(0.02, 9, 290, 112, -3, "EH! SAYA|SANGAT SUKA|PISANG!!!")] }),
  S(15820, "gereja.png", { transisi: "tanpa", pelaku: [orang("07.png", 540, 780, { gerak: "getar", skala: [0.92, 1.06] })],
    benda: [svg("matahari.svg", 890, 700, 400, "m-matahari:0", "belakang")],
    hiasan: ["j-kilat:0", "m-cuaca:0:9:CERAH!!!:E09A00"] }),
  S(16480, "gereja.png", { pelaku: [orang("08.png", 540, 1060, { gerak: "getar", jalur: [[0, -1100, 0], [0.7, -40, 0], [0.9, 0, 0]] })],
    hiasan: [T(0.1, 9, 320, 130, -3, "KALAU BEGITU...")] }),
  S(17550, "gereja.png", { transisi: "tanpa", guncang: 0.2,
    pelaku: [motor(amblas(0.02)), pisang({ jalur: amblas(0.02) }), karung({ jalur: jatuh(0.02) })],
    hiasan: [T(0.05, 9, 290, 140, 3, "UBINYA JUGA!"), "m-timbang:30:68:0.2"] }),
  S(18400, "sinar.png", { transisi: "tanpa", pelaku: [orang("09.png", 540, 840, { gerak: "getar", skala: [1, 1.14] })],
    hiasan: [T(0.05, 9, 290, 180, -4, "MAMAAA...")] }),
  S(19400, "gereja.png", { transisi: "tanpa", pelaku: [orang("10.png", 540, 750, { klip: "flow/10.mp4", gerak: "getar", jalur: masuk(900) })],
    benda: [],
    hiasan: [T(0.02, 9, 290, 134, -3, "AYAMNYA|JUGA!")] }),
  S(20000, "gereja.png", { transisi: "tanpa", guncang: 0.2,
    pelaku: [motor(amblas(0.02)), pisang({ jalur: amblas(0.02) }), karung({ jalur: amblas(0.02) }), ayam({ jalur: jatuh(0.02) })],
    benda: [svg("bulu-ayam.svg", 620, 920, 700, "m-bulu:0.2")],
    hiasan: ["m-timbang:68:130:0.18", "j-kilat:0.2"] }),
  // kebun fajar: tenang, tanpa lelucon
  S(20640, "kebun.png", { transisi: "j-pudar", kam: [1, 1.1], pelaku: [orang("12.png", 540, 400, { gerak: "diam", jalur: [[0, -420, 0], [0.5, -300, -10], [1.0, -180, 0], [1.5, -80, -10], [2.1, 30, 0]] })],
    hiasan: [T(0.3, 9, 300, 112, 0, "SEJAK PAGI|MAMA KE KEBUN...")] }),
  S(22720, "kebun.png", { transisi: "j-pudar", kam: [1.06, 1.16], pelaku: [orang("11.png", 540, 680)],
    hiasan: [T(0.2, 9, 300, 112, 0, "MEMILIH|YANG TERBAIK.")] }),
  S(24320, "kebun.png", { transisi: "j-pudar", kam: [1.1, 1], pelaku: [orang("12.png", 540, 400)],
    benda: [svg("hati.svg", 830, 1050, 400, "m-hati:0.6"), svg("hati.svg", 230, 1200, 330, "m-hati:1.6")],
    hiasan: [T(0.05, 2.25, 300, 104, 0, "MENGHARGAI KASIH|ORANG..."), T(2.35, 9, 300, 120, 0, "BERARTI MAU|MENERIMA.")] }),
  S(28120, "gereja.png", { transisi: "j-pudar", pelaku: [orang("13.png", 540, 660, { skala: [1, 1.08] })],
    benda: [svg("hati.svg", 880, 980, 330, "m-hati:0")],
    hiasan: [T(0.05, 9, 290, 120, -2, "TERIMA KASIH,|MAMA.")] }),
  S(29630, "gereja.png", { pelaku: [orang("14.png", 540, 1080, { gerak: "getar", jalur: masuk(1100) })],
    hiasan: ["m-laju:0", T(0.05, 9, 320, 130, -3, "MINGGU DEPAN...")] }),
  S(30790, "sinar.png", { transisi: "tanpa", guncang: 0.02,
    pelaku: [{ img: "15.png", x: 540, bawah: 1640, w: 1000, gerak: "diam", klip: "flow/15.mp4", skala: [0.8, 1.16] }],
    hiasan: ["j-kilat:0", "j-garis:0:540:1150", "j-ledak:0:9:540:430:360", "m-slam:0:9:320:180:-6:KAMBING!!!"] }),
  S(32500, "sinar.png", { transisi: "tanpa", pelaku: [orang("16.png", 540, 680, { gerak: "getar", skala: [1.1, 1] })],
    hiasan: ["j-kilat:0", T(0.05, 9, 290, 180, 4, "HAH?!")] }),
  S(33700, "jalan.png", { pelaku: [{ img: "21.png", x: 540, bawah: 1660, w: 880, gerak: "getar", klip: "flow/21.mp4", jalur: [[0, -1000, 0], [1.2, -60, 0], [3.2, 40, 0], [4.6, 900, -40, -14]] }],
    benda: [svg("asap-knalpot.svg", 190, 1500, 360, "m-asap", "belakang")],
    hiasan: [T(0.4, 9, 290, 112, -3, "SAMPAI RUMAH...|SEMOGA.")] }),
];

const ASAL = JSON.parse(process.argv[2]);
const sfx = (id, dariMs, dur, berkas, lufs = -38) => (berkas ? { id, dariMs, dur, berkas: "bunyi/" + berkas, asal: ASAL[berkas], lufs } : { id, dariMs, dur });
const b = (t) => sfx("boing", t, 700, "boing.wav");
const d = (t) => sfx("dum", t, 600, "dum.wav");
const sfxTambah = [
  sfx("lonceng", 60, 1600), sfx("langkah", 300, 1400), sfx("sapuan", 2640, 500), d(5650), b(8000),
  sfx("turun", 10500, 1100, "turun.wav"), sfx("gong", 11600, 900), sfx("hujan", 12790, 1400), b(14300), sfx("kilau", 15830, 900),
  sfx("langkah", 16500, 900), d(17750), sfx("turun", 18450, 900, "turun.wav"), b(19420), d(20200), b(20300),
  sfx("burung", 20700, 2600), sfx("kilau", 27100, 1000),
  sfx("embek", 30150, 1000, "embek.wav", -38), sfx("gong", 30790, 1200), sfx("embek", 31050, 1000, "embek.wav", -36),
  b(32520), sfx("embek", 35200, 1000, "embek.wav"), sfx("turun", 36400, 1100, "turun.wav"),
];
const musik = (id, dariMs, keMs, lufs) => ({ id, musik: true, sesuaiBrief: true, lufs, dariMs, keMs });

fs.writeFileSync(path.join(__dirname, "adegan.json"), JSON.stringify({
  catatan: ["Dibuat oleh buat-adegan.cjs."],
  warna: { latar: "#140D0A", latar2: "#2A1C14", teks: "#FFFFFF", aksen: "#FFD400", bayang: "0 4px 12px rgba(0,0,0,0.9)" },
  teks: "kinetik",
  sisipJeda: { ms: 29450, tambah: 800 },
  ekorMs: 5800,
  kunciWarna: true,
  penutup: { nama: "Ivanovich", sub: "RD Frederik Ivan Haryanto", palet: 18 },
  sfxTambah,
  sfxLatar: [musik("sukacita-1", 0, 20640, -33), musik("harapan-4", 20640, 29400, -31), musik("sukacita-1", 33700, 37200, -33)],
  adegan,
}, null, 1));
