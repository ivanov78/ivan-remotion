# Tugas: foto profesional dan rekomendasi layout "Binusian"

Berkas ini untuk Codex. Baca juga `../REMOTION/AGENTS.md` dan `../.github/copilot-instructions.md`. Jangan mengubah kode di `src/`. Satu asisten mengerjakan satu tugas; setelah selesai, catat di `../REMOTION/CATATAN.md`.

## Bahan

- Foto asli milik pengguna: `public/foto/binusian.jpg` (625 x 1279, orang berdiri penuh, blazer marun, dasi biru bergaris, celana krem, latar taman atap dengan gedung di belakang). **Jangan ditimpa atau dihapus.**
- Percobaan awal (hanya acuan, bukan hasil akhir): `../OUTPUT-REMOTION/binusian.png`.
- Tulisan yang diminta pengguna: **"Binusian"**. Jangan menambah tulisan, tagline, logo, atau nama lain tanpa persetujuan pengguna.

## Bagian 1: jadikan foto profesional

Ini foto pengguna sendiri, dan wajah serta tubuhnya harus tetap asli.

Boleh:
- Koreksi cahaya, warna, keseimbangan putih, kontras; warna kulit tetap natural.
- Pertajam dan perbesar resolusi (target sisi lebar minimal 1080 px, tanpa tampak berplastik).
- Luruskan sedikit bila miring.
- Rapikan latar: redam atau kaburkan elemen yang mengganggu supaya perhatian ke orangnya.
- Perluas kanvas (bagian latar saja) menjadi rasio 9:16 supaya kepala dan sepatu tidak terpotong.

Tidak boleh:
- Menggambar ulang atau menghasilkan wajah, tangan, pakaian, atau tubuh. Jangan mengubah bentuk wajah atau tubuh, jangan menghaluskan kulit berlebihan, jangan mengganti pakaian.
- Memakai wajah orang lain.

Keluaran (simpan di `public/foto/`, nama baru):
1. `binusian-pro.png`: foto profesional, 1080 x 1920 atau lebih, rasio 9:16, kepala dan sepatu utuh dengan sedikit ruang di tepi.
2. `binusian-potongan.png`: orang yang sama dipotong dari latar, **latar benar-benar transparan** (kanal alpha), tepi bersih tanpa halo, rasio dan ukuran sama dengan nomor 1. Ini dipakai untuk menaruh tulisan di belakang orang.

Periksa kedua berkas: transparansi sungguhan (bukan kotak-kotak abu yang ikut tergambar), tidak ada teks atau bingkai di dalam gambar.

## Bagian 2: rekomendasi layout

Tulis di `REKOMENDASI-LAYOUT.md` (di folder ini), 3 pilihan layout untuk kanvas 1080 x 1920, 30 fps, yang menggabungkan foto dan tulisan "Binusian". Untuk tiap pilihan beri:
- Gambaran singkat (2 sampai 3 kalimat) dan alasan mengapa menarik.
- Posisi dan ukuran tulisan (x, y, ukuran huruf), jenis huruf, warna (kode heksadesimal).
- Susunan lapisan (latar, tulisan di belakang atau di depan orang, efek).
- Gerak singkat untuk versi video 5 detik (apa yang bergerak dan kapan).

Aturan:
- Tulisan harus berada di area aman media sosial: x 120 sampai 780, y 290 sampai 1248 (tombol TikTok, Reels, dan Shorts menutup tepi). Percobaan awal melanggar aturan ini (tulisan di y sekitar 1420 sampai 1650), jadi koreksi.
- Warna mengambil dari foto (marun blazer, krem celana, hijau tanaman, biru dasi). Jangan memilih warna merek atau logo yang tidak diberikan pengguna.
- Beri satu rekomendasi utama dan alasannya di bagian akhir.

## Urutan kerja

1. Kerjakan Bagian 1, lalu **berhenti dan minta persetujuan pengguna** atas hasil fotonya.
2. Setelah disetujui, tulis Bagian 2.
3. Jangan membuat komposisi Remotion. Setelah pengguna memilih layout, Claude Code yang mengerjakannya di `src/Foto.tsx`.
4. Catat hasilnya di `../REMOTION/CATATAN.md`.

---

## Revisi 1 (hasil pemeriksaan Claude Code, 2026-12-09)

Hasil pertama sudah dinilai: wajah tetap asli, kepala dan sepatu utuh, `binusian-potongan.png` transparan dengan benar. Yang perlu diperbaiki sebelum Bagian 2:

1. **Halo di tepi orang (`binusian-pro.png`).** Ada lingkaran cahaya terang mengelilingi kepala dan di sisi blazer, terlihat jelas bila diperbesar. Buang halo itu: bersihkan warna latar lama yang terbawa di tepi (decontaminate edge), perhalus tepi mask secukupnya, dan pastikan rambut, telinga, dan kerah tidak ikut terpotong atau terlalu kabur.
2. **Latar terlalu buram dan tampak tempelan.** Kaburkan secukupnya, seperti foto kamera lensa jarak dekat (bokeh alami), bukan blur merata. Pertahankan bentuk dan tekstur daun, gedung, dan lantai agar latar tetap terasa seperti taman atap yang sama. Hilangkan goresan atau garis aneh di sisi kiri.
3. **Orang tampak melayang.** Tambahkan bayangan lembut di bawah kaki dan sepatu yang searah dengan cahaya foto asli, supaya orang menyatu dengan lantai.
4. **Ketajaman.** Foto asli hanya 625 px lebar, jadi jangan mengejar detail yang tidak ada. Pertajam ringan di wajah dan pakaian tanpa membuat kulit berplastik atau tekstur kain palsu.

Batasan tetap berlaku: wajah, tubuh, dan pakaian tidak digambar ulang atau diubah.

Keluaran revisi (nama baru, **jangan menimpa** berkas versi pertama):
- `public/foto/binusian-pro-v2.png` (1080 x 1920, kepala dan sepatu utuh).
- `public/foto/binusian-potongan-v2.png` (latar transparan, tepi bersih, tanpa halo; hanya bila potongan lama juga perlu diperbaiki, misalnya tepi bahu kanan yang tampak bergerigi).

Periksa kembali dengan memperbesar tepi kepala, bahu, dan sepatu. Setelah selesai, **berhenti dan minta persetujuan pengguna** sebelum menulis Bagian 2, lalu catat di `../REMOTION/CATATAN.md`.

---

## Persetujuan Revisi 1 dan lanjut ke Bagian 2 (2026-12-09)

Hasil revisi sudah diperiksa oleh Claude Code dan **disetujui**:
- `public/foto/binusian-pro-v2.png` dan `public/foto/binusian-potongan-v2.png` dipakai sebagai foto utama. Halo hilang, latar menyatu, orang menapak di lantai, wajah tetap asli.
- Perbaikan kecil yang tidak perlu dikerjakan Codex: latar akan dikaburkan di Remotion bila layout memerlukannya (gunakan `binusian-potongan-v2.png` di depan dan `binusian-pro-v2.png` sebagai latar). Tepi lengan kanan blazer pada potongan sedikit bergerigi; abaikan.

Sekarang kerjakan **Bagian 2** di atas: tulis `REKOMENDASI-LAYOUT.md` (di folder ini) dengan tiga pilihan layout dan satu rekomendasi utama.

Tambahan untuk Bagian 2:
- Gunakan `binusian-pro-v2.png` dan `binusian-potongan-v2.png`, bukan versi pertama.
- Tulisan tetap hanya **"Binusian"**. Tulis tiap layout dengan mengingat area aman (x 120 sampai 780, y 290 sampai 1248) dan posisi kepala orang (sekitar y 110 sampai 330) supaya tulisan tidak menutup wajah.
- Manfaatkan potongan: salah satu pilihan sebaiknya menaruh tulisan di belakang orang (orang menimpa sebagian huruf).
- Jangan membuat komposisi Remotion; setelah pengguna memilih layout, Claude Code yang mengerjakannya di `src/Foto.tsx`.
- Setelah selesai, **berhenti dan minta persetujuan pengguna**, lalu catat di `../REMOTION/CATATAN.md`.
