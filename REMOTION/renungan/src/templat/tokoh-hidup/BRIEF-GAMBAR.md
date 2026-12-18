# Brief gambar • templat "Tokoh Hidup"

Untuk siapa pun yang membuat gambar (Antigravity, atau Romo lewat generator gambar). Hasil akhir: **hanya PNG**, tokoh tanpa latar, satu berkas per adegan.

## Gaya (rujukan: `rujukan-gaya.png`, pilihan Romo 2026-12-18)
Ilustrasi komik digital semi-realistis bertema Kitab Suci:
- garis tepi cokelat tua tegas dan bersih, pewarnaan cel dengan bayangan lembut berundak
- proporsi dan wajah realistis tapi tetap tergambar (bukan foto), ekspresi jelas terbaca
- palet bumi hangat: pasir, oker, krem, cokelat, dengan satu aksen kuat (merah tua pada jubah, emas pada perhiasan)
- lipatan kain jelas, busana zaman Kitab Suci (tunik, jubah, selendang kepala), tangan digambar utuh dengan jari
- cahaya hangat dan lembut, tanpa efek neon, tanpa gaya anime

Yang **tidak** dibawa dari gambar rujukan: latar kota dan kerumunan (diganti tanpa latar), tanda air atau logo di sudut, tombol panah. Jangan menjiplak wajah atau komposisi rujukan; ambil gayanya saja.

## Aturan berkas
1. PNG **transparan** di luar tokoh (alpha asli, bukan kotak putih atau kotak-kotak palsu). Tepi bersih tanpa halo putih.
2. Satu adegan satu PNG. Isi: satu tokoh, dua tokoh, atau tokoh dengan satu benda penting. Tanpa kerumunan, tanpa pemandangan, tanpa teks, tanpa tanda tangan, tanpa tanda air.
3. Ukuran sisi terpanjang 1400 sampai 2000 piksel. Beri sedikit ruang kosong di sekeliling tokoh.
4. Bingkai konsisten: setengah badan (dari pinggang ke atas) untuk percakapan dan emosi, badan penuh untuk berjalan atau berdiri. Kaki dan tangan jangan terpotong di tengah. Setengah badan boleh terpotong rata di bawah.
5. Nama berkas `01.png`, `02.png`, dan seterusnya, **urut sesuai narasi**. Taruh di `PROJECTS/ID/kartun/`.
6. Tokoh sama harus tampak sama di semua gambar: wajah, rambut, janggut, warna dan model busana. Buat dulu lembar tokoh (depan, tiga perempat, profil, tiga ekspresi), lalu pakai sebagai acuan untuk tiap adegan.

## Bila generator tidak bisa transparan
Buat di latar satu warna polos yang tidak ada pada tokoh (hijau terang #00B140), lalu hapus latar dengan alat hapus latar (sekali jalan per berkas) dan periksa tepinya di latar gelap dan terang. Jangan menyerahkan PNG berlatar.

## Isi daftar gambar dari tahap 2 (Claude)
Untuk tiap adegan, satu baris:

`NN | detik mulai | tokoh | bingkai (setengah/penuh) | ekspresi dan pose | benda | kalimat narasi yang diiringi`

Lalu satu blok prompt gaya tetap untuk ditempel di setiap gambar:

> Digital comic illustration, semi-realistic, clean dark-brown outlines, cel shading with soft stepped shadows, warm earthy palette, biblical-era clothing, expressive realistic face, detailed hands, soft warm light. Single subject only, isolated on a transparent background, no scenery, no crowd, no text, no watermark, no signature.

Ditambah deskripsi tokoh tetap (salin persis di semua adegan) dan pose adegan itu.

## Opsional, tahap lanjut: lapisan untuk gerak mata dan mulut
Per tokoh utama, PNG transparan tambahan pada kanvas yang sama dengan gambar utamanya: mata tertutup, dua sampai tiga bentuk mulut. Tanpa ini tokoh hanya bernapas dan bergoyang.
