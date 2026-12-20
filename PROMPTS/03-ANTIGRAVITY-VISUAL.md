# 3 • Antigravity — Desain visual

Untuk setiap caption hook yang disetujui, periksa ruang aman dengan teks terpanjang dan perubahan cahaya per rasio. Dokumentasikan posisi dan kontras di visual.md. Pisahkan teks dari ilustrasi agar dapat dianimasikan.

Ikuti brief/KREATIF.md bagian 3, brief/arah.json, consultation/keputusan-kreatif.json dan semua keluaran di MULAI.md. Periksa setiap ukuran terpilih.

Baca brief, storyboard dan catatan tahap 2. Gunakan REMOTION/ART-DIRECTION.md, KARAKTER.md, COMPONENTS.md dan MOTION-V2.md. Prioritaskan pembuka, momen perubahan dan penutup.

Susun visual terpisah di assets/. Gunakan ID karakter tetap, sudut, busana dan skala yang konsisten. Pisahkan bidang latar, wajah, mata, anggota tubuh dan properti. Tuliskan pusat rotasi dan viewBox SVG. Gunakan gambar tanpa skrip aktif. Periksa lisensi dan akses sumber. Untuk B-roll yang belum tersedia, usulkan visual orisinal yang benar-benar dapat dibuat.

Buat cuplikan visual atau sketsa beranotasi untuk tiga momen utama. Tinjau pada ukuran ponsel. Jika menguji gaya baru, gunakan lab/ episode atau INOVASI dan jangan mengubah aset bersama. Simpan kode hanya di renungan/src/produksi/ID atau src/experiments/ID. Variasi baru perlu nama baru.

Tulis assets/visual.md berisi keputusan artistik per adegan, file acuan, titik gerak, ukuran, ruang teks, sumber cahaya, urutan kedalaman, waktu kontak objek untuk SFX, batas dan solusi cadangan. Buat assets/manifest.json dengan bentuk berikut.

```json
{"assets":[{"id":"kunci-01","file":"assets/kunci-01.svg","source":"Ilustrasi orisinal untuk episode ini","license":"Aset internal proyek","scenes":["s01"]}]}
```

Isi sumber dan status izin faktual. Untuk komponen yang sudah ada, hilangkan file dan isi source dengan jalur serta ID pustaka. Untuk aset eksternal sertakan pencipta, URL, bukti penggunaan, atribusi dan batasan. Jangan menggunakan placeholder sebagai bukti. Jalankan cek ID lalu serah ID 3. Serahkan daftar dependensi visual kepada Codex.
