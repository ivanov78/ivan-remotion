# Pelita • karakter dan alur terkunci

Dokumen kunci untuk tokoh Pelita dan gaya "dunia tinta bercahaya" (referensi: video Lilin yang takut habis dan Percikan air kotor). Berlaku untuk episode baru yang memilih jalur Pelita pada konsultasi 1B. Tidak menggantikan [PRODUCTION-PIPELINE.md](../PRODUCTION-PIPELINE.md). Tahapnya sama, hanya isi tahap 2, 4 dan 5 diikat oleh aturan di sini. Tokoh realistis Codex di [KARAKTER.md](KARAKTER.md) tetap dipakai untuk jalur lain. Jangan dicampur dalam satu episode.

Jalur kedua dan cara meminta karakter ada di [PERCIKAN.md](PERCIKAN.md).

## 1. Kapan memakai Pelita

Tawarkan sebagai satu kartu pada 1B, bukan pilihan bawaan. Cocok bila renungan bersifat batin dan simbolis (takut, harapan, berbagi, pulang) dan punya satu benda atau gerak yang bisa menjadi metafora (api, air, jalan, pintu). Kurang cocok untuk kisah tokoh Kitab Suci bernama atau adegan keluarga yang butuh wajah realistis. Romo yang memutuskan lewat `pilih`. Tanpa persetujuan, jangan dipakai.

## 2. Identitas tetap (tidak boleh berubah antar episode)

Kode: [renungan/src/stickman/Stickman.tsx](renungan/src/stickman/Stickman.tsx). Lembar acuan: OUTPUT-REMOTION/pelita-lembar-karakter.png.

| Unsur | Ketetapan |
|---|---|
| Kepala | Bulat besar, warna pasir #F8DDB8, garis tepi indigo #1E2142, pipi #F29A86 |
| Jambul api | Selalu ada. Bentuk dan tinggi mengikuti emosi (`face.flame`). Warna #FF7A1A, #FFB02E, #FFE9A6. Ini tanda "nyala batin", bukan api sungguhan |
| Selendang | Teal #1FA59B dan #147A74, bergoyang oleh angin |
| Badan | Balutan songke bergaya: dasar #2B2147, emas #F0B73E, merah #C9443B, krem #F6ECD6, ungu #46306B. Motif terinspirasi, bukan motif adat tertentu. Bila renungan menyebut daerah, tanyakan motif yang tepat kepada Romo |
| Anggota badan | Indigo dengan garis tepi krem #F3EADB agar terbaca di latar gelap. Sendi bulat, tangan lingkaran tanpa jari |
| Sepatu | Koral #E8704F |
| Larangan | Tanpa mulut berlebihan, tanpa dasi merah dan kepala putih polos (milik akun lain), tanpa logo atau teks identitas pada badan, tanpa halo |

Pelita mewakili "kita", bukan tokoh bernama. Ia tidak berbicara di layar. Suara hanya narasi Romo.

Ekspresi tersedia (`FACES`): netral, takut, kaget, lega, ragu, berani, syukur, bingung. Pose (`POSE`): berdiri, takut, kaget, berani, berbagi, ragu, syukur, ditambah `walkPose`. Perpaduan memakai `mixPose` dan `mixFace`. Tambahan ekspresi atau pose boleh, asal kompatibel mundur dan dicatat di HANDOFF. Jangan mengubah palet atau proporsi tanpa keputusan Romo.

Batas yang diakui: tangan tanpa jari (pose doa tampak menyentuh benda), tampak samping hanya menggeser fitur wajah, ekspresi lega agak sombong. Hindari adegan yang bergantung pada genggaman halus atau sudut tiga perempat.

## 3. Gaya dunia (kebiasaan tetap)

1. **Satu metafora visual per episode.** Satu benda tumbuh dan berubah sepanjang cerita (lilin menjadi banyak, air menjadi jernih). Tentukan di tahap 2, jangan menambah simbol kedua.
2. **Dunia tunggal berkamera.** Satu grup SVG yang digeser dan diskalakan. Kamera bergerak karena alasan cerita (mendekat saat takut, melebar saat berbagi).
3. **Gelap yang hidup.** Latar gelap berwarna (indigo, bukan hitam), sumber cahaya nyata pada dunia, mask cahaya radial, bayangan mengikuti sumber. Gelap tidak berarti Tuhan absen. Jangan menutup episode dalam gelap.
4. **Tekstur tinta.** Filter `rough` (feTurbulence + feDisplacementMap) dengan `colorInterpolationFilters="sRGB"`. Tanpa itu warna bergeser.
5. **Gerak mengikuti kata.** Tiap aksi utama jatuh pada kata atau jeda nyata dari `kata.json`, bukan pada hitungan kasar. Api, napas dan percikan bereaksi pada envelope suara (`env.json`).
6. **Satu jeda hening di titik terberat.** Musik turun, SFX berhenti, gambar nyaris diam. Lindungi jeda doa.
7. **Caption** mengikuti KREATIF.md (KINETIC selektif, caption hook). Font: Cormorant Garamond. Kata negatif biru-es italik, kata baik berwarna api. Satu gagasan per kemunculan. Sisakan adegan tanpa tulisan. NONE dihormati sepenuhnya.
8. **Suara.** Musik turun saat suara hadir (peta ducking `duck.json`, 100 = suara hadir). SFX sintetis lokal, tanpa bahan luar. Langkah kaki belum punya suara, tambahkan bila adegan jalan penting.
9. **Skala.** Tokoh jauh lebih kecil dari benda metafora. Perpindahan lintas skala memakai gerak yang sah (percikan terbang ke tangan), bukan memegang lilin raksasa.

## 4. Alur tahap dengan Pelita

| Tahap | Pemegang | Isi untuk jalur Pelita |
|---|---|---|
| 1, 1B | Codex | Audio, analisis, konsep. Kartu "Pelita + dunia tinta" disertakan sebagai satu pilihan |
| 2 | Claude AI | `creative-direction.md` menulis: metafora tunggal, daftar adegan dengan kata pemicu (ms absolut), pose dan ekspresi Pelita per adegan, jalur kamera, titik jeda hening, daftar caption sesuai mode TEKS, rencana SFX dan ducking |
| 3 | dilewati | Pelita digambar dengan kode, tanpa SVG Antigravity. Catat "dilewati atas keputusan jalur Pelita" di HANDOFF dan jangan memalsukan serah 3 |
| 4 | Claude AI atau Codex | Kode entri di `src/<nama>/` dengan pola folder di bagian 5. Pemegang dicatat di HANDOFF sebelum bekerja |
| 5 | Claude AI | Evaluasi bertimestamp: tonton tanpa suara, dengar tanpa gambar, periksa framing, sinkron kata, kontras, area aman |
| 6 | Codex | Master, QC, kredit, salin ke OUTPUT-REMOTION tanpa menimpa |

Bila pipeline resmi (`serah 3` wajib) menolak melewati tahap 3, hentikan dan tanyakan Romo. Jangan memanipulasi berkas handoff. Perubahan pada pipeline.mjs adalah keputusan terpisah.

## 5. Struktur kode episode

Setiap episode adalah entri sendiri di `renungan/src/<nama>/`, tidak menyentuh Root.tsx, scenes.tsx atau transkrip bersama. Pola, contoh nyata di [src/lilin-pelita](renungan/src/lilin-pelita):

- `index.ts`, `Root.tsx`: registerRoot dan satu `Composition` (1080x1920, 30 fps)
- `data.ts`: waktu absolut (ms) benda metafora, kurva, SFX
- `parts.tsx`: komponen benda (api, lilin, air dan lain-lain), `mixC` hex
- `World.tsx`: kamera, ruang, pencahayaan, penempatan Pelita
- `pelita.ts`: jalur x, pose dan kunci wajah per waktu, `handWorld(ms)`
- `Cap.tsx`: caption
- `kata.json`, `duck.json`, `env.json`: dari audio episode (lihat `lilin-setup.mjs` sebagai contoh penyiapan, salin dan sesuaikan, jangan ubah aslinya)

Impor Pelita dari `../stickman/Stickman` dan pustaka umum dari `../percikan/util`. Perubahan pada Stickman.tsx harus kompatibel mundur karena Uji.tsx, Sheet.tsx dan lilin-pelita memakainya.

Render dari REMOTION/renungan:

    npx tsc --noEmit -p .
    npx remotion still src/<nama>/index.ts <CompId> out.png --frame=N
    npx remotion render src/<nama>/index.ts <CompId> ../../OUTPUT-REMOTION/<nama>-claude.mp4 --codec=h264 --crf=18 --concurrency=6

Nama berkas baru, jangan menimpa render lama.

## 6. Daftar periksa tahap 5 untuk Pelita

Tandai Lulus, Perlu revisi, Belum diperiksa atau Tidak berlaku, dengan waktu dan bukti, terpisah per ukuran.

- Pelita tetap sama dengan lembar acuan (palet, songke, jambul, selendang)
- Tiap aksi utama jatuh pada kata atau jeda yang benar
- Satu metafora, satu jeda hening, akhir tidak dalam gelap
- Kaki tidak meluncur saat berjalan, lengan tidak tersembunyi di balik kepala
- Teks terbaca di layar kecil, tidak menutupi wajah atau benda cerita
- Ducking dan level SFX pada campuran akhir. LUFS dan true peak diukur (acuan −18 sampai −15 LUFS, maksimal −1 dBTP)
- Tidak ada klaim tonton atau dengar penuh bila belum dilakukan

## 7. Status per 2026-12-16

- Karakter: selesai (lembar, uji gerak, songke). Pustaka: `src/stickman`.
- Episode pembuktian: OUTPUT-REMOTION/lilin-pelita-claude.mp4 (82,7 s, 1080x1920). Hanya frame diam yang diperiksa, gerak penuh dan audio belum diuji, menunggu penilaian Romo.
- Yang belum ada: episode Pelita yang lahir dari pipeline penuh (1 sampai 6), suara langkah, tangan berjari, pose tiga perempat.

## 8. Templat baku: Pelita dari "Lilin yang takut habis" (v2)

Atas arahan Romo (2026-12-18), rupa dan perilaku Pelita seperti di episode Lilin yang takut habis versi Pelita (kode [src/lilin-pelita](renungan/src/lilin-pelita)) dikunci sebagai Pelita baku. Ini berlaku bagi semua episode jalur Pelita.

- Sumber rupa: `renungan/src/stickman/Stickman.tsx` (palet `C`, `FACES`, `POSE`, `mixPose`, `mixFace`, `walkPose`). Tabel bagian 2 adalah deskripsinya.
- Sumber pemakaian: `src/lilin-pelita` (`pelita.ts` untuk jalur, pose dan wajah per kata, `World.tsx` untuk skala dan kamera, `parts.tsx` untuk lilin dan api).
- Sidik SHA-256 Stickman.tsx saat dikunci: `9d0ff96e2b7cbdf7a99f7a7b033d70a875b108007ba10f5138d7fecf70211b81`
- Periksa sebelum memakai: `sha256sum REMOTION/renungan/src/stickman/Stickman.tsx`. Bila berbeda, baca `git diff` dan pastikan palet, proporsi, jambul, selendang dan songke tidak berubah. Perubahan yang kompatibel mundur (pose atau ekspresi baru) boleh, catat di HANDOFF dan perbarui sidik di sini.
- Jangan mengubah palet atau proporsi tanpa keputusan Romo. Episode baru membuat entri sendiri di `src/<nama>/` dan memakai Pelita lewat impor, bukan salinan.
