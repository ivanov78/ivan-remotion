export const busana = ["harian", "tenun", "resmi", "jubah"] as const;
export const sudut = [
  "depan",
  "serong-kanan",
  "kanan",
  "belakang",
  "kiri",
  "serong-kiri",
] as const;
export const emosi = [
  "tenang",
  "senyum",
  "gembira",
  "sedih",
  "terkejut",
  "berdoa",
] as const;
export type Busana = (typeof busana)[number];
export type Sudut = (typeof sudut)[number];
export type Emosi = (typeof emosi)[number];
// Kunci objek adalah ID permanen. Tinggi diukur dari telapak ke pusat wajah.
export const tokoh = {
  lina: {
    nama: "Lina",
    usia: 7,
    tinggi: 432,
    kepala: 1.05,
    kulit: "#ca7548",
    rambut: "#342338",
    warna: "#bd4136",
    aksen: "#ffd06b",
    baju: "harian",
    ciri: "Dua cepol dan pita kuning",
  },
  niko: {
    nama: "Niko",
    usia: 15,
    tinggi: 568,
    kepala: 1,
    kulit: "#ad603c",
    rambut: "#242035",
    warna: "#315477",
    aksen: "#f3b04f",
    baju: "tenun",
    ciri: "Rambut ikal dan alis tebal",
  },
  ella: {
    nama: "Ella",
    usia: 27,
    tinggi: 626,
    kepala: 0.96,
    kulit: "#d88b5b",
    rambut: "#3c2332",
    warna: "#8b354e",
    aksen: "#ffcf85",
    baju: "resmi",
    ciri: "Rambut panjang dan bando emas",
  },
  yohan: {
    nama: "Yohan",
    usia: 42,
    tinggi: 678,
    kepala: 1.02,
    kulit: "#a95935",
    rambut: "#302237",
    warna: "#364260",
    aksen: "#e9ac5d",
    baju: "harian",
    ciri: "Janggut dan belahan samping",
  },
  rosa: {
    nama: "Rosa",
    usia: 65,
    tinggi: 584,
    kepala: 0.97,
    kulit: "#bc724e",
    rambut: "#655668",
    warna: "#a23f36",
    aksen: "#ffcf75",
    baju: "tenun",
    ciri: "Sanggul perak dan anting emas",
  },
  petrus: {
    nama: "Petrus",
    usia: 76,
    tinggi: 618,
    kepala: 1,
    kulit: "#ab6344",
    rambut: "#d9c7b5",
    warna: "#594160",
    aksen: "#ffd392",
    baju: "resmi",
    ciri: "Kacamata bulat dan kumis putih",
  },
} as const;
export type IdTokoh = keyof typeof tokoh;
export const daftar = Object.keys(tokoh) as IdTokoh[];
