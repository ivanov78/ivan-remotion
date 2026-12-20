# Suara Romo

Gunakan rekaman narasi terpisah sebelum menambah musik. Node.js dan FFmpeg harus tersedia. Jalankan di REMOTION/renungan.

    node suara-romo.mjs public/narasi.mp4
    node suara-romo.mjs public/narasi.mp4 --sinkron

Hasil ada di out/suara-romo berupa WAV mono 48 kHz 24 bit dan laporan JSON. Hasil berulang diberi nomor. Rekaman asli tetap utuh. Semua kanal digabung menjadi mono, jadi pilih sumber suara tunggal.

- Mode rapi memendekkan bagian hening di bawah -42 dBFS sepanjang minimal 1,25 detik menjadi 0,9 detik. Hening tepi yang cukup panjang disisakan sekitar 0,3 detik di awal dan 0,5 detik di akhir. Periksa bagian bersuara pelan dan buat transkrip baru sebelum mengatur animasi. Video pembicara perlu dipotong mengikuti laporan juga.
- Mode --sinkron mempertahankan durasi untuk animasi atau video lama. Rentang manual dibisukan.
- Kedua mode mengurangi dengung rendah dan derau ringan, mengangkat 125 Hz dan 3,2 kHz, mengurangi 290 Hz, mengompresi dinamika dan menargetkan -17 LUFS serta -2 dBTP. Cek nilai aktual pada laporan.

## Memotong suara tertentu

Dengarkan dahulu. Tandai batuk, salah ucap, pengulangan atau gangguan yang perlu dibuang pada waktu asli dalam milidetik. Simpan sebagai JSON UTF-8 tanpa BOM. Setiap pasangan berarti awal dan akhir. Daftar jaga melindungi jeda yang sengaja dipertahankan. Hindari rentang tumpang tindih.

    {"buang":[[3070,3630]],"jaga":[[77000,78600]]}

Contoh khusus Surat dari Nazaret menghilangkan siulan dan menjaga jeda sebelum Maria.

    node suara-romo.mjs public/surat-nazaret.mp4 nazaret-edit.json
    node suara-romo.mjs public/surat-nazaret.mp4 nazaret-edit.json --sinkron

Jangan gunakan daftar waktu Nazaret untuk rekaman lain. Dengarkan sambungan pada posisiHasilMs di laporan. Untuk Remotion, salin WAV terpilih ke public dengan nama baru dan gunakan staticFile. Simpan salinan hasil penting karena out tidak masuk Git.
