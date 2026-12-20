# Pustaka Suara • Audio Library v1

[Buka katalog](renungan/public/audio-v1/index.html) · [Demo dengar](renungan/out/audio-v1/demo-petik-fajar.mp4) · [Register](renungan/public/audio-v1/lisensi.csv) · [Paket portabel](renungan/out/audio-v1/pustaka-suara-v1.zip)

## Pilih suara

Petik Fajar menjadi favorit awal untuk kisah dan pengharapan. Gunakan Tuts Hening untuk meditasi, Pelita Malam untuk doa dan Langit Pagi untuk suasana cerah. Musik tersusun dalam beberapa bagian dan memiliki akhir sendiri. Tanda Fajar tersedia sebagai motif bunyi singkat. Di katalog, pilih judul, dengarkan bagian yang diinginkan lewat grafik, ubah gain atau waktu masuk lalu salin objek trek. Volume pemutar independen dari campuran akhir. Ekstrak ZIP sebelum membuka index.html. ZIP berisi aset dan katalog, sedangkan integrasi React ada di proyek.

## Contoh di src/AdeganAudio.tsx

```tsx
import { AudioMix } from "./audio";
import map from "./audio/nazaret.json";

export function AdeganAudio() {
  return (
    <AudioMix
      voice={{map, gainDb: -2}}
      tracks={[
        {id:"petik-fajar", gainDb:-9, duckDb:9},
        {id:"halaman", startMs:3080, gainDb:-17}
      ]}
    />
  );
}
```

AudioMix sudah memutar narasi. Jika video atau komponen lain sudah memutarnya, gunakan AudioLayer dengan track dan voice yang sama agar hanya musik atau efek yang ditambahkan. Gunakan satu AudioLayer per trek. Hindari musik ganda pada video yang memiliki backsound lama. Contoh ini tidak mengganti komposisi SuratNazaret.

## Narasi baru dan auto ducking

1. Siapkan suara final dengan [Suara Romo](renungan/SUARA-ROMO.md). Letakkan rekaman narasi terpisah di public dengan nama baru. Campuran musik dan suara akan membuat deteksi keliru.
2. Dari renungan jalankan perintah berikut dengan nama berkas yang sesuai.

       node audio-v1/analisis.mjs public/narasi-baru.wav src/audio/narasi-baru.json

3. Impor JSON baru sebagai map. Perbarui peta setelah pemotongan audio. Nilai terakhir opsional adalah ambang dalam dBFS, bawaan -40. Untuk ruangan berisik coba -34 dan periksa apakah ucapan lembut masih terdeteksi. Analisis memakai energi suara setiap 20 ms, sehingga batuk dan suara latar yang keras juga bisa memicu penurunan musik.
4. startMs mengatur awal di timeline, trimMs melewati bagian awal sumber, durationMs membatasi panjang. Semua relatif terhadap awal komposisi atau Sequence yang membungkus AudioMix. Sesuaikan nilai voice untuk narasi, nilai trek untuk musik atau SFX. gainDb adalah volume dasar dalam dB, gunakan nilai 0 atau negatif. Musik turun hingga 9 dB lagi saat ada ucapan. Atur duckDb ke 0 untuk mematikannya. SFX memiliki duckDb 0 secara bawaan.
5. Musik mulai turun hingga 160 ms sebelum ucapan, bertahan sekitar 320 ms setelahnya lalu kembali perlahan selama 900 ms. Musik memakai fadeInMs 900 dan fadeOutMs 1800 secara bawaan. Tidak ada pengulangan otomatis. Tambah trek berikutnya dengan tumpang tindih pudar jika durasi video melebihi musik.
6. Pada Remotion Studio pilih AudioLibraryV1 untuk demo terpisah berdurasi 21 detik. Bandingkan props duckDb 0 dan 9 serta ubah music ke salah satu ID musik di register. Periksa awal, jeda, akhir kalimat dan puncak gabungan. Tidak ada limiter otomatis pada master.

## Kerja bersama

- Claude menandai emosi, jeda dan kata pemicu dengan waktu pada narasi final.
- Antigravity menentukan bingkai pemicu efek, misalnya awal gerak kertas. Pilih satu aksen yang berguna.
- Codex memasang trek, memeriksa sumber dan level, lalu merender salinan pratinjau. Di HANDOFF catat ID aset, startMs, trimMs, gainDb, duckDb, nama peta suara dan kredit. Ikuti [alur bersama](MOTION-GUIDE.md).

## Asal aset dan verifikasi

24 aset v1 disintesis lokal untuk proyek ini. Lima efek awal berasal dari out/bunyi-01. Instrumen dan efek merupakan bunyi sintetis. Register tidak mengklaim status domain publik, hak eksklusif atau jaminan bebas Content ID. Summit tetap di luar paket. Lihat [catatan kredit sebelumnya](KREDIT-NAZARET.txt) jika memakai Summit.

Untuk tambahan pihak ketiga, catat judul, pembuat, URL sumber, tanggal, rincian lisensi, bukti izin, atribusi, batas penggunaan dan SHA-256 sebelum memasukkan aset. Skrip registrasi.mjs khusus untuk 24 aset lokal awal. Jangan gunakan label sintesis lokal pada aset eksternal. Pertahankan ID dan sumber lama. Tambahkan entri baru ke src/audio/registry.json dan public/audio-v1/lisensi.json dengan isi yang sama. Jalankan dari renungan dengan Node.js, dependensi proyek dan FFmpeg.

    node audio-v1/verifikasi.mjs
    node audio-v1/katalog.mjs
    npm run lint
    npx remotion render AudioLibraryV1 out/audio-v1/demo-baru.mp4 --concurrency=4

Verifikasi memeriksa aset dan peta Nazaret, menguji reduksi musik serta memperbarui CSV. Pembuatan katalog memperbarui index.html dari audio-v1/katalog.html. Skrip sintesis dan efek merupakan arsip pembuatan awal. Aset sudah tersedia di public, sehingga render tidak perlu menjalankannya.
