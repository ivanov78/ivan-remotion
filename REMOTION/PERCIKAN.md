# Percikan • karakter dan alur terkunci

Jalur kedua untuk video Claude, berdampingan dengan [PELITA.md](PELITA.md). Dasarnya video Percikan air kotor, Maria tidak memegang peta, dan versi kedua Tuhan datang tanpa notifikasi. Tidak menggantikan [PRODUCTION-PIPELINE.md](../PRODUCTION-PIPELINE.md). Tahap 2 dan 5 dipegang Claude, aturan tahap sama dengan PELITA.md bagian 4 (tahap 3 dilewati karena tokoh digambar dengan kode).

## 1. Pilihan jalur per episode

Satu episode memakai satu jalur. Pada 1B tawarkan keduanya sebagai kartu, Romo memilih lewat `pilih`.

| | Pelita | Percikan |
|---|---|---|
| Suasana | gelap, bercahaya, simbolis | terang, hangat, jenaka, ekspresif |
| Cocok untuk | batin, takut, harapan, pulang | cerita sehari-hari, humor lembut, tokoh dengan wajah dan kostum |
| Tokoh | satu tokoh tetap, Pelita | pemeran dari buku pemeran (bagian 3) |
| Teknik | dunia tunggal berkamera, mask cahaya | adegan berpanel, lingkaran pembuka, stiker kata, kamera zoom |

## 2. Identitas gaya (tetap)

- Kertas krem hangat (`Paper`), kecuali adegan malam atau judul yang gelap. Palet di `src/percikan/util.ts` (`PAL`). Jangan menambah warna di luar palet tanpa alasan cerita.
- Rig `Figure` di `src/percikan/figure.tsx`: kepala besar, mata bulat, alis ekspresif, lengan IK. Ekspresi dari `MOOD` (neutral, calm, annoyed, grumpy, happy, laugh, worried, pray, smug, wince, surprised, sad). Jangan mengubah proporsi rig. Tambah mood atau kostum bila perlu, kompatibel mundur.
- Huruf: Fraunces untuk judul dan stiker, Nunito untuk takarir (`src/percikan/fonts.ts`). Takarir `Captions`: kata hampa berwarna koral, kata hangat berwarna air, kata biasa emas.
- Gerak: pantulan (`bounce`) untuk kemunculan, riak (`Ripple`) untuk bunyi atau kejadian, stiker kata besar untuk penekanan, gelembung pikiran bergambar (bukan tulisan) untuk isi batin. Satu benda pengikat per episode (tetes air, ponsel, kunci).
- Transisi: lingkaran pembuka dari titik cerita. Adegan panjang boleh satu dunia dengan kamera zoom (contoh `src/tuhan-percikan`).
- Hindari tulisan dalam gelembung yang menduplikasi takarir. Pakai ikon.
- Peredupan dipakai sebagai drama (cahaya ponsel di tengah gelap), jangan sebagai gaya tetap.

## 3. Buku pemeran (ID tetap)

Pemeran memakai ID, bukan deskripsi bebas, supaya wajah dan busana sama di semua video.

| ID | Rupa (rig `Figure`) | Dipakai di | Peran lazim |
|---|---|---|---|
| kita | rambut sebahu cokelat tua, baju teal | Percikan, Maria, Tuhan datang | penonton, pengamat, tokoh "kita" |
| orang | rambut pendek cokelat, baju koral | Percikan, Tuhan datang | orang lain, lawan bicara, yang terabaikan |
| teresia | busana karmel cokelat, kerudung gelap | Percikan air kotor | tokoh kisah suster |
| sister | busana biru abu, kerudung gelap | Percikan air kotor | tokoh kisah suster |
| maria | busana biru, kerudung biru | Maria tidak memegang peta | Maria |
| anak | dua kuncir berpita koral, kaus kuning #F2B843, celana kodok biru #3A6EA5 berkancing emas, rambut #2A2118, skala 0,76 dari dewasa | terkunci 2026-12-17, dipakai di Jalan ke kantor pos | anak, cucu, murid |
| lansia | rambut abu #C9C6C0 bersanggul belakang, kacamata, kerut, kardigan ungu #8A5F7A, V krem dan bros emas | terkunci 2026-12-17, dipakai di Jalan ke kantor pos | nenek, kakek (varian rambut), saksi iman |
| imam | rambut hitam rapi #2A2118, kemeja hitam #2E2E3A, kerah putih | terkunci 2026-12-17, dipakai di Jalan ke kantor pos | imam, pembawa renungan (tanpa nama Romo) |

Ketiga ID terkunci atas persetujuan Romo pada 2026-12-17, berdasarkan lembar rupa `OUTPUT-REMOTION/lembar-rupa-pemeran-baru.png`. Rupa tidak diubah di tempat: perubahan baju, rambut, atau warna dibuat sebagai ID baru atau varian (mis. `anak-hujan`). Pakai dengan `<Figure kind="anak" elbow="out" />`.

Pemeran baru ditambah sebagai ID baru di `STYLE` pada figure.tsx, dengan ciri tertulis (rambut, busana, warna, aksesori) dan dicatat di tabel ini. Tokoh Kitab Suci atau tokoh bernama perlu persetujuan Romo atas rupa dan busana, dan konteks budaya (Manggarai, Flores, Nusantara) ditanyakan lebih dulu.

## 4. Cara meminta karakter (supaya ada alternatif dan konsisten)

Rumus singkat yang cukup saya terima di awal episode:

    Jalur: Pelita | Percikan | tawarkan keduanya
    Pemeran: pakai ID yang ada (kita, orang) | buat baru: <nama, usia, ciri, busana>
    Peran di cerita: <siapa mewakili siapa>
    Pertahankan: <hal yang tidak boleh berubah, misalnya busana atau warna>
    Boleh diubah: <hal yang boleh bervariasi>
    Alternatif: 2 | 3 pilihan rupa (ya atau tidak)

Aturan yang saya pegang:
1. **Buku pemeran dulu.** Bila ID sudah ada, saya pakai apa adanya. Konsistensi lintas video datang dari ID yang sama.
2. **Alternatif lewat kartu.** Bila Anda minta alternatif, saya buat lembar rupa (seperti lembar Pelita) berisi 2 atau 3 pilihan satu tokoh pada latar yang sama, Anda memilih, lalu pilihan itu dikunci sebagai ID dan dicatat di tabel. Saya tidak membuat video penuh untuk menguji rupa.
3. **Perubahan rupa = ID baru.** Mengubah baju atau rambut tokoh yang sudah dipakai tidak ditimpa. Jadi versi lama tetap utuh. Varian kecil (kostum liburan, kerudung) dicatat sebagai varian ID, misalnya `kita-hujan`.
4. **Wajah emosi** dibatasi daftar mood. Permintaan ekspresi baru dicatat sebagai mood baru, jangan menggambar ulang per adegan.
5. **Satu episode, satu jalur.** Jangan mencampur Pelita dan Percikan dalam satu video. Versi bergaya lain dibuat sebagai versi kedua dengan narasi dan data suara yang sama (contoh Tuhan datang tanpa notifikasi).
6. **Dua sumber kebenaran.** Rupa tokoh ada di kode (`STYLE`) dan tabel bagian 3, bukan di ingatan percakapan. Bila keduanya berbeda, kode yang menang dan tabel diperbarui.

Rekomendasi kebiasaan: untuk satu seri konten, tetapkan dua pemeran utama (misalnya kita dan orang) dan satu tokoh penjaga (Pelita untuk renungan batin). Penonton mengenali mereka dari video ke video, sedangkan latar, benda pengikat, dan musik yang berganti memberi variasi.

Catatan rig: untuk tangan yang menggantung di sisi badan, beri target dekat badan (handL [-70,372], handR [70,372]) agar siku menekuk keluar. Target seperti [-125,360] membuat lengan tampak menyilang.

Lengan normal (wajib untuk video baru): beri `elbow="out"` pada setiap `<Figure>`. Akar masalahnya, IK siku bawaan memilih siku yang lebih rendah sehingga lengan menggantung menekuk ke dalam dan tampak menyilang. Dengan `elbow="out"` siku selalu keluar dari badan, dan lengan yang terangkat tetap memakai aturan lama. Bawaannya sengaja `"low"` supaya video Percikan dan Maria lama bisa dirender ulang persis sama.

## 5. Daftar periksa tahap 5 untuk Percikan

- Tokoh sama dengan buku pemeran (rambut, busana, warna)
- Aksi utama jatuh pada kata yang benar, stiker dan riak tidak telat
- Tangan tidak menyilang janggal atau menutupi wajah (semua Figure memakai `elbow="out"`, periksa target tangan)
- Takarir tidak menutup wajah atau benda cerita, kontras terbaca di layar kecil
- Satu benda pengikat, satu momen hening, akhir tidak dalam gelap
- Volume: musik puncak sekitar 0,38 sampai 0,40, SFX kali 0,56, LUFS di kisaran −18 sampai −15, puncak maksimal −1 dBTP
- Tidak ada klaim tonton atau dengar penuh bila belum dilakukan

## 6. Status 2026-12-17

Kode: `src/percikan`, `src/maria`, `src/tuhan-percikan`. Belum ada episode Percikan yang lahir dari pipeline 1 sampai 6, dan lembar rupa pemeran anak, lansia, imam sudah ada (OUTPUT-REMOTION/lembar-rupa-pemeran-baru.png, rupa belum dikunci Romo). Lengan menyilang sudah diperbaiki dengan `elbow="out"`; versi v2 Tuhan datang tanpa notifikasi dirender dengan perbaikan ini (frame detik 37 diperiksa, gerak penuh belum ditonton).

Episode Jalan ke kantor pos (jalan-ke-kantor-pos-0212ed33): pemeran anak, lansia, imam, satu dunia berkamera tanpa potong, `elbow="out"`, kartu judul bisu (suara judul dibisukan di mixing), teks KINETIC hanya tiga kemunculan. Kode di `src/jalan`, render `OUTPUT-REMOTION/jalan-ke-kantor-pos-percikan-claude.mp4`.

**Jalan ke kantor pos v2 (2026-12-17):** menggantikan arah v1 (satu dunia tanpa potong, tiga teks) atas persetujuan Romo setelah v1 terasa datar. v2 memakai takarir per kata penuh (`Captions` percikan; judul 0–4,2 s tetap bisu), 27 bidikan dengan peralihan iris, geser, dan potong (daftar `SHOTS` di `src/jalan/Video.tsx`, dua lapisan World selama 520 ms), wajah menoleh lewat prop baru `turn` di `Figure` (opt-in, default 0, menggeser fitur wajah maks 30 px), dan mulut mengikuti `voiceAt` hanya di jendela `IMAM_SAYS` dan `ANAK_SAYS`. Waktu kata diselaraskan dengan `align-kata.mjs` (hasil `transcript/kata.aligned.json`, disalin ke `src/jalan/kata.json`). Pelajaran: episode berdialog wajib punya takarir penuh, potongan adegan yang terlihat, dan toleh serta gerak mulut; rig frontal tanpa itu terasa kaku. Render: `OUTPUT-REMOTION/jalan-ke-kantor-pos-percikan-claude-v2.mp4` (104 s, −17,8 LUFS, puncak −3,4 dBFS, dekode lulus). Belum ditonton penuh oleh Claude.

## 7. Rig MANUSIA PENUH (terkunci 2026-12-17, atas keputusan Romo)

Rupa anak, lansia, dan imam berbentuk manusia lengkap (kaki bersepatu, lutut, badan, lengan, tangan berjari, kepala karikatur lembut) menjadi pilihan baru di samping rig Figure Percikan. Rig Figure lama tetap untuk video lama; episode baru dengan pemeran ini memakai rig manusia penuh.

- Kode: `renungan/src/pemeran/Manusia.tsx`. `Human` (tampak depan), `HumanSide` (tampak samping, menghadap kanan; balik dengan `scale(-1 1)`), `Head`, `HeadSide`, `SheetManusia` (lembar rupa). Lembar: `OUTPUT-REMOTION/lembar-rupa-manusia-penuh.png`.
- Props penting: `walk` (fase 0..1; hitung dari jarak, `fase = arah*x / (232*skala*bs)` supaya kaki tidak meluncur), `hands` (target tangan di koordinat badan, bahu depan ±76,-490, bahu samping 0,-486), `item` (benda di tangan), `open` (mulut bicara dari envelope suara), `blink`, `tilt`, `look`, `armsOver` (tangan digambar di atas kepala).
- Skala tokoh: bs badan, hs kepala. anak 0,74 / 0,9; lansia 0,9 / 0,98; imam 1 / 1. Skala dunia Jalan 0,52. Tinggi kepala dari tanah = (514 + 100*hs) * bs * skala.
- Aturan siku: lengan lurus kecuali memang menekuk; tangan rendah di samping (y > -340) siku ke belakang, lainnya ke depan. Kaki tumpu hampir lurus, lutut menekuk hanya saat kaki terangkat.
- Rupa: anak = kuncir (samping: satu sanggul) berpita koral, kaus kuning lengan pendek, celana pendek biru, kaus kaki putih, sepatu koral, tas ransel koral. Lansia = sanggul abu, kacamata bulat, kerut, kardigan ungu, rok panjang ungu tua, bros emas. Imam = rambut hitam rapi, kemeja hitam berkerah putih, celana dan sepatu hitam.
- Belum ada ekspresi samping sedih dan kaget, dan belum ada tampak belakang. Tambahkan sebelum dipakai episode lain bila perlu.

Episode pertama dengan rig ini: Jalan ke kantor pos v3 (`src/jalan3`, memakai data `src/jalan/data.ts`).
