# 1 • Claude Code — Audio dan transkrip

Pelaksana: Claude Code. Alur baku ada di PRODUCTION-PIPELINE.md bagian ALUR BAKU. Jangan merancang alur baru; variasi hanya di isi gerak.

Tandai kandidat caption hook dalam analisis narasi dan momen penting. Catat waktu, ucapan pemicu, kemungkinan teks pembuka, jembatan, tekanan kata, penutup dan jeda yang perlu dilindungi. Bedakan ucapan asli dari tafsir. Lanjutkan ke 1B sesuai arahan Romo (DIRECTED).

Tujuan tahap ini ialah narasi yang mudah dipahami dan waktu yang dapat dipercaya. Baca brief/MASTER-PROMPT.md, REMOTION/renungan/SUARA-ROMO.md dan REMOTION/AUDIO-V1.md. Gunakan rekaman sesuai arahan pengguna. Jangan mengubah file asli.

- Jika belum ada episode, jalankan mulai. Jika sudah ada episode tahap 1 yang terputus, gunakan audio ID. Jangan menjalankan transkrip.mjs tanpa nama keluaran karena dapat menimpa transkrip lama.
- Untuk rekaman yang harus tetap sinkron dengan video gunakan --sinkron. Untuk batuk, pengulangan atau jeda yang perlu dilindungi, gunakan --siapkan, dengarkan sumber lalu tulis input/edit.json memakai milidetik asli. Gunakan buang hanya ketika jelas aman. Pertahankan bacaan atau jeda yang meragukan. Jika hasil otomatis sudah terbentuk, buat revisi baru dengan --baru --siapkan.
- Dengarkan audio/final.wav dan sambungan pada posisiHasilMs. Periksa audio/edit.json dan audio/duck.json. Jangan mengubah WAV setelah analisis. Peta harus sesuai dengan salinan public/produksi/ID/narasi.wav.
- Cocokkan transcript/kata.json dan transcript/narasi.txt dengan ucapan. Simpan token.json sebagai bukti awal. Koreksi salah eja, catat tanda waktu ambigu dan kalimat tidak jelas. Tinjau nama tokoh serta urutan ayat. Jangan memasukkan kalimat baru.
- Jika ada JSON, bandingkan input/motion.json dan storyboard/motion-aligned.json. Gunakan kata pemicu untuk mencocokkan waktu kosong. Jangan menyamakan durasi efek dengan durasi adegan. Tanpa JSON, susun adegan dari nol.

Tulis audio/catatan.md berisi ringkasan suara, jeda penting, potongan, risiko makna, tekanan kata, rujukan ke waktu final, format audio, LUFS, dBTP dan masalah yang perlu dikonfirmasi. Pastikan transcript/narasi.txt dapat dibaca sebagai teks berurutan. Lengkapi analysis/ sesuai brief/KREATIF.md. Jalankan cek ID lalu serah ID 1. Langsung kerjakan 1B dan tahap 2 sendiri. Tidak ada serah ke asisten lain; Codex dan Antigravity baru dipakai untuk gambar setelah storyboard (tahap 2) selesai. Catat pelaksana dengan pipeline/pelaksana.mjs ID 1 "Claude Code".
