# Templat baku "Lukisan Hidup"

Gaya editing baku untuk renungan bergambar: gambar diam bergaya lukisan hangat (satu PNG 1080x1920 per adegan) dihidupkan dengan lapisan gerak, caption sinkron, dan SFX lembut. Disetujui pengguna dari episode acuan **Tumbuh di tempat yang salah** (ID tumbuh-di-tempat-yang-salah-34f9a5ad).

## Pakai untuk rekaman berikut
Syarat: tahap 1 (audio, transkrip kata) dan 2 (storyboard) selesai, tahap 3 menghasilkan assets/s01.png sampai sNN.png sesuai id adegan.

```
node REMOTION/renungan/lukisan-hidup.mjs ID --render
```
Satu perintah ini:
1. membaca storyboard, kata, audio, dan gambar di PROJECTS/ID,
2. menyusun caption (salah dengar diperbaiki lewat koreksi-kata.json, kata judul dilewati),
3. membuat lukisan-hidup/gerak.json otomatis sekali (kamera, goyang bunga, efek, SFX),
4. menulis src/produksi/ID/r01/data.json dan entry.tsx,
5. merender video tanpa SFX, lalu mencampur SFX dengan ffmpeg,
6. mengukur level dan menyalin ke PROJECTS/ID/preview/preview.mp4 (berkas render di out/ID/lukisan-hidup-REV.mp4).

Tanpa `--render` hanya menyiapkan data. `--rev r02` membuat versi baru tanpa menimpa. `--atur-ulang` menimpa gerak.json otomatis.

## Yang bisa disetel (PROJECTS/ID/lukisan-hidup/gerak.json)
- `cam`: [skala awal, skala akhir, geser x awal, akhir, geser y awal, akhir] dalam persen.
- `sway`: bunga yang bergoyang, {cx, top, base} dalam piksel 1080x1920. Dideteksi otomatis untuk bunga kuning.
- `efek` per adegan: `motes` (kilau melayang), `rays` (berkas cahaya), `burst` (ledakan mekar), `steam` (uap, perlu x,y cangkir), `crack` (retakan menyala), `seed` (benih terbang, perlu assets/benih-berbulu.svg).
- `sfx`: {id, at (ms), dur (ms)} memakai berkas di public/audio-v1/sfx.
Efek yang butuh koordinat (uap, retakan) tidak bisa ditebak, isi tangan setelah melihat gambar.

## Aturan baku
- Tanpa musik kecuali diminta. SFX saja.
- SFX lembut: tiap efek diratakan ke -38 LUFS, lowpass 4,5 kHz, fade masuk 0,4 d dan keluar 1 d. Hasilnya sekitar 20 dB di bawah narasi (narasi -17,8, SFX saja -37,6). Jangan dinaikkan. Pengguna dua kali menilai lebih keras dari ini terlalu kencang. Atur di aturan-sfx.json.
- Caption di bawah (jarak bawah 150 px), maks 6 kata per potong, tidak menutupi bunga atau wajah. Judul hanya di adegan pertama.
- Gambar yang hanya memakai zoom dan geser dianggap kurang. Lapisan gerak wajib ada.
- Sari atau tokoh utama tidak bergerak (gambar utuh). Gerak tokoh butuh gambar berlapis atau klip AI dan perlu izin pengguna karena mengirim gambar ke layanan luar.

## Berkas
- Episode.tsx: komponen LukisanHidup, digerakkan data.json.
- koreksi-kata.json: salah dengar transkrip yang sudah dikenal. Tambah per episode di PROJECTS/ID/lukisan-hidup/koreksi.json.
- aturan-sfx.json: kata kunci adegan ke efek suara dan level baku.
- font/Lora.woff2 (lisensi OFL).

## Batas yang diketahui
Bunyi hanya diukur levelnya, belum didengar oleh pembuat. Goyang bunga memakai salinan gambar bertopeng sehingga bisa tampak sedikit bayangan ganda. Tahap 4 pada alur resmi dipegang Codex, jadi catat di integrasi.md siapa yang menjalankan templat ini.
