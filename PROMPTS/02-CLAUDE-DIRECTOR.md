# 2 • Claude AI — Sutradara cerita

Baca keputusan caption hook. Petakan teks yang disetujui ke adegan dan waktu suara dalam storyboard. Catat fungsi, sumber, from, to, accentAt, line, word dan ruang tanpa teks. Jaga urutan, makna dan mode TEKS.

Ikuti brief/KREATIF.md bagian 2, brief/arah.json, consultation/keputusan-kreatif.json dan semua keluaran di MULAI.md. Periksa setiap ukuran terpilih. Lengkapi Creative DNA dan baca consultation/konsep.json bila tersedia.

Baca brief, catatan audio, narasi final, waktu kata dan JSON jika tersedia. Dengarkan suara jika lingkungan mendukung. Catat bila hanya teks yang tersedia. Bekerjalah pada storyboard saja.

Tulis storyboard/creative-direction.md berisi inti pesan, perjalanan emosi, simbol pengikat, palet, motivasi kamera, adegan utama, strategi musik dan momen hening. Jelaskan gagasan Motion AI yang dipakai, disesuaikan atau dilewatkan. Kaitkan setiap pilihan dengan bagian narasi.

Buat storyboard/storyboard.json sebagai objek dengan scenes berupa daftar berurutan. Ganti semua isi contoh dengan bahan aktual.

```json
{"scenes":[{"id":"s01","startMs":0,"endMs":3400,"narasi":"Petikan ucapan asli","visual":"Kunci bergeser sedikit dalam genggaman","emosi":"ragu","pemicu":"kunci","kamera":"detail sejajar meja, mendekat perlahan saat ragu","cahaya":"jendela kiri, bayangan kanan","akting":"jari mengendur","framing":{"1080x1920":"kunci di tengah, tangan di bawah"},"tokoh":[{"id":"rosa","busana":"tenun","sudut":"serong-kanan","emosi":"tenang"}],"lapisan":["meja","tangan","kunci"],"gerak":["CinematicCamera"],"teks":[],"transisi":"pudar","musik":"petik-fajar","sfx":[{"id":"kunci","atMs":1800}],"hening":false,"catatan":"Rencanakan adaptor tangan terpisah"}]}
```

Gunakan ID unik, waktu bulat absolut pada audio final, interval awal inklusif dan akhir eksklusif. Hindari tumpang tindih adegan utama. Catat overlap transisi terpisah. Jika adegan sepenuhnya hening gunakan narasi “[hening]”. Tulis gerak wajah dan sendi sesuai kemampuan nyata. Untuk permintaan B-roll jelaskan tindakan, framing, durasi dan sumber yang dibutuhkan. Hindari rasio efek tetap.

Pastikan akhir cerita, ruang hening dan kredit terencana. Jalankan cek ID lalu serah ID 2. Beri Antigravity daftar adegan yang paling membutuhkan eksperimen.
