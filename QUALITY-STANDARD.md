# Standar mutu • Renungan

Tinjau mode teks yang disetujui pada tiap format. Cocokkan ejaan dan waktu dengan ucapan, periksa area aman serta keterbacaan ketika bergerak. Untuk SUBTITLE dan HYBRID periksa kelengkapan seluruh ucapan. NONE harus bebas tulisan.

Periksa 1B sesuai brief/KREATIF.md. Pastikan keputusan punya dasar, arahan pengguna dipertahankan dan setiap klaim audio dibedakan dari tafsir. Sejak tahap 2 cocokkan Creative DNA, akting, sumbu kamera, kontinuitas cahaya dan framing. Catat hasil terpisah per ukuran pada tahap 3–6. Jangan menyatakan seluruh versi lulus jika baru memeriksa satu.

Tandai setiap butir dengan Lulus, Perlu revisi, Belum diperiksa atau Tidak berlaku beserta bukti. Cantumkan waktu untuk masalah audio dan gambar. Pemeriksaan struktur oleh pipeline melengkapi pemeriksaan manusia dan AI.

| Tahap | Bukti yang diperlukan |
| --- | --- |
| 1 • Audio | Dengar sumber, hasil dan setiap sambungan. Tidak ada kata, napas bermakna atau jeda refleksi yang hilang. Tinjau nama, istilah iman, angka, kutipan dan ejaan. Catat ketidakpastian. Periksa LUFS, true peak, durasi, sumber peta ducking dan basis waktu JSON. |
| 2 • Cerita | Nyatakan pesan, perubahan emosi, momen utama dan penutup. Cocokkan narasi tiap adegan dengan audio final, gunakan waktu dalam milidetik. Jelaskan jeda atau selisih durasi. Periksa alasan pemilihan visual dan efek. |
| 3 • Visual | Tinjau pembuka, klimaks, penutup pada ukuran ponsel. Periksa ruang aman, kontras, siluet, aksesori, ekspresi, proporsi tangan, arah tatapan, sumber aset dan konsistensi warna. |
| 4 • Pratinjau | Putar dari awal hingga akhir. Periksa bingkai di kedua sisi setiap peralihan, sinkronisasi kata, teks, efek, keheningan, volume suara dan izin aset. Pastikan narasi tidak diputar dua kali. Lampirkan hasil lint dan pemeriksaan perubahan. |
| 5 • Evaluasi | Bedakan temuan wajib, peningkatan opsional dan bagian yang dipertahankan. Kaitkan setiap kritik dengan bukti, dampak, solusi serta titik waktu. Pisahkan dugaan perhatian penonton dari data analitik nyata. |
| 6 • Final | Cocokkan setiap temuan dengan tindakan dan hasil uji ulang. Konfirmasi format, keutuhan audio, durasi dan pemutaran. Dengar lewat perangkat yang tersedia. Catat perangkat yang tidak diuji. |

## Kriteria rilis internal

Jangan sebut siap terbit bila masih ada kesalahan makna, kutipan meragukan yang ditampilkan, aset tanpa izin yang memadai, ucapan terpotong, clipping, berkas tidak dapat diputar, teks penting terhalang, atau temuan wajib belum selesai. Simpan versi percobaan terpisah. Untuk campuran narasi gunakan kisaran awal −18 sampai −15 LUFS dan puncak sejati maksimal −1 dBTP sebagai acuan editorial. Jelaskan penyimpangan yang disengaja. Jangan menaikkan gain hanya demi angka.

Perintah bukti dari folder renungan, ganti jalur dengan berkas nyata.

    ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,duration -of json "video.mp4"
    ffmpeg -hide_banner -i "video.mp4" -af ebur128=peak=true -f null -
    ffmpeg -v error -xerror -i "video.mp4" -f null -
    npm run lint
    git diff --check
    git status --short

Untuk video tegak periksa AMAN pada theme.ts. Untuk video lebar tentukan batas aman berdasarkan format tujuan. Catat ID audio dan aset, pencipta, rujukan, kebutuhan atribusi dan teks kredit siap salin. Jika tidak ada kredit eksternal, jelaskan alasannya. Tahap 6 menghasilkan master lokal. Publikasi merupakan keputusan pengguna.
