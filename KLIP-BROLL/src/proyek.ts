// Satu-satunya berkas yang perlu diubah untuk tiap klip baru.
// Semua waktu dalam milidetik (ms).

/** Bagian video asli yang dipakai: [dari, sampai]. */
export type Potongan = [dariMs: number, sampaiMs: number];

export type BRoll = {
  /** Waktu pada video SESUDAH dipotong. */
  dariMs: number;
  sampaiMs: number;
  /** Nama berkas di public/ (foto: png/jpg, klip: mp4/mov/webm). */
  berkas: string;
  /** true: pembicara mengecil di sudut, B-roll di belakangnya (PiP).
   *  false: B-roll menutup layar, suara pembicara tetap berjalan. */
  pip?: boolean;
};

export type Proyek = {
  /** Nama berkas video di public/, atau null bila belum ada. */
  video: string | null;
  /** Bagian yang dipakai. Kosong = seluruh video. */
  potongan: Potongan[];
  /** Foto atau klip pendukung. */
  broll: BRoll[];
  /** Teks kata demi kata dari src/transkrip.json (node transkrip.mjs ...). */
  teks: boolean;
  /** "cover" memenuhi layar (video tegak); "contain" memuat utuh (video lebar). */
  muat: "cover" | "contain";
};

export const PROYEK: Proyek = {
  video: null,
  potongan: [],
  broll: [],
  teks: false,
  muat: "cover",
};
