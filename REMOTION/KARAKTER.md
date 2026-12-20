# Pustaka karakter renungan • 01

Buka [katalog lokal](renungan/out/pustaka-tokoh.html) untuk memilih tampilan. Unduh SVG transparan untuk ilustrasi diam atau salin tag Tokoh untuk animasi Remotion. Katalog dapat dipindahkan sebagai satu file HTML. Gambar dan video di out tidak dilacak Git.

## Panduan kontinuitas untuk Claude AI, Antigravity dan Codex

| ID | Umur | Ciri tetap | Pakaian awal |
| --- | --- | --- | --- |
| lina | 7 | Dua cepol, pita kuning | Harian |
| niko | 15 | Ikal dan alis tebal | Tenun |
| ella | 27 | Rambut panjang dan bando emas | Resmi |
| yohan | 42 | Janggut dan belahan samping | Harian |
| rosa | 65 | Sanggul perak dan anting emas | Tenun |
| petrus | 76 | Kacamata bulat dan kumis putih | Resmi |

Semua tokoh fiktif. Nama tidak menentukan peran Alkitab atau hubungan keluarga. Gunakan [identitas.ts](renungan/src/karakter/identitas.ts) sebagai acuan tunggal. Pertahankan ID, proporsi, warna, aksesori, dan ciri wajah untuk episode berikutnya. Tambahkan ID baru untuk versi usia yang berbeda. Jangan mengubah profil lama untuk keperluan satu adegan.

1. Claude mencatat ID, pakaian, arah pandang, emosi serta waktu adegan. Contoh catatan untuk HANDOFF adalah “00:04–00:08 • rosa • tenun • serong-kanan • senyum • menatap Lina”.
2. Antigravity membandingkan pose dengan [tampilan tubuh](renungan/out/katalog-Tokoh.png), [sudut](renungan/out/katalog-Sudut.png) dan [ekspresi](renungan/out/katalog-Emosi.png). Untuk dialog, arah kiri dan kanan mengikuti layar. Tampilan kiri menggunakan pencerminan, jadi periksa sisi aksesori jika penting dalam cerita.
3. Codex mengimpor komponen dari src/karakter, mempertahankan skala bersama pada adegan kelompok, dan memeriksa kaki di garis lantai yang sama. Catat perubahan busana yang disengaja. Ikuti [panduan bersama](MOTION-GUIDE.md) untuk batas kerja dan pengujian.

## Contoh di src/Adegan.tsx

```tsx
import { Tokoh } from "./karakter";

export function Adegan() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1080 1920">
      <g transform="translate(335 1330)">
        <Tokoh id="rosa" busana="tenun" sudut="serong-kanan" emosi="senyum" />
      </g>
      <g transform="translate(716 1330)">
        <Tokoh id="lina" busana="harian" sudut="serong-kiri" emosi="gembira" faseMs={610} />
      </g>
    </svg>
  );
}
```

Tokoh menghasilkan grup SVG dengan titik asal di antara telapak kaki. Potret menerima opsi serupa dan menghasilkan SVG sendiri di dalam kotak berukuran tetap. hidup mengaktifkan napas dan kedipan, faseMs menggeser waktu tiap tokoh dan tatapan menerima −1 hingga 1 pada koordinat wajah. Pilih hidup={false} untuk gambar diam. Sudut adalah pose diskret. Gunakan potongan kamera untuk berganti sudut. Untuk gerak kamera, tempatkan SVG di Plane3D dari motion/v2. Pustaka ini belum memakai rig sendi tubuh JointedCharacter.

- busana memakai harian, tenun, resmi atau jubah.
- emosi memakai tenang, senyum, gembira, sedih, terkejut atau berdoa.
- sudut memakai depan, serong-kanan, kanan, belakang, kiri atau serong-kiri. Wajah tersembunyi dari belakang.

## Membuat ulang hasil

Jalankan dari renungan, gunakan nama keluaran baru. Perintah ekspor HTML memerlukan esbuild yang tersedia pada instalasi proyek dan membuat berkas perantara .cjs berdampingan. Hanya HTML yang perlu dibuka.

    node katalog-tokoh.mjs out/pustaka-baru.html
    npx remotion still LembarTokoh out/tubuh-baru.png
    npx remotion still LembarSudut out/sudut-baru.png
    npx remotion still LembarEmosi out/emosi-baru.png
    npx remotion render KatalogTokoh out/tokoh-baru.mp4 --concurrency=4

Lembar cetak dirancang untuk enam tokoh. Sesuaikan tata letak sebelum menambah baris atau kolom. Katalog HTML memakai daftar aktual.
