# Templat baku "Coret Lincah"

Gaya editing baku untuk renungan **tanpa gambar lukisan per adegan**: stickman orisinal Ceko (kepala krem besar, syal jingga) di latar warna datar, benda cerita SVG, teks kinetik sinkron kata, dan SFX lembut. Acuan: episode tumbuh-di-tempat-yang-salah-34f9a5ad (render cl-r01).

## Pakai
Syarat: tahap 1 selesai (`transcript/kata.json`, `audio/final.wav`, `audio/duck.json`). Storyboard dan tahap 3 tidak wajib; semua gambar dari kode dan `public/coret-lincah`.

```
node REMOTION/renungan/coret-lincah.mjs ID --render
```
Opsi: `--rev cl-r02` versi baru tanpa menimpa, `--cuplikan DETIK` render awal saja untuk uji, `--atur-ulang` membuat ulang adegan.json otomatis.

Satu perintah ini: koreksi salah dengar (koreksi-kata.json milik Lukisan Hidup, ditambah PROJECTS/ID/coret-lincah/koreksi.json bila ada), membagi narasi jadi adegan per kalimat, memilih pose, emosi, palet, benda dan karusel dari isi kalimat, menulis src/produksi/ID/REV, merender tanpa SFX, lalu mencampur SFX dengan ffmpeg ke out/ID/coret-lincah-REV.mp4.

## Yang bisa disetel
- `PROJECTS/ID/coret-lincah/adegan.json`: dibuat otomatis sekali, boleh disetel tangan (pose, emosi, bg.gambar, benda). Tidak ditimpa tanpa `--atur-ulang`.
- `aturan-adegan.json`: kata kunci ke pose/emosi, palet, kata yang tidak ditekan.
- `aturan-benda.json`: kata kunci ke benda cerita.
- `aturan-sfx.json`: level dan penempatan SFX.
- Aset: `public/coret-lincah` (manifest.json). Rujukan pembuatan aset: BRIEF-ANTIGRAVITY.md.

## Aturan baku
- Tanpa musik kecuali diminta. SFX saja.
- SFX lembut seperti Lukisan Hidup: diratakan ke -38 LUFS, lowpass 4,5 kHz. Jangan dinaikkan.
- Tokoh orisinal, jangan meniru akun atau karakter lain. Jangan pakai karakter kantor pos.
- Jangan mengubah Root.tsx, scenes.tsx, atau templat lain.

## Batas uji
Dekode dan level diukur lewat ffmpeg. Gerak penuh dan audio perlu ditonton atau didengar pengguna di ponsel.
