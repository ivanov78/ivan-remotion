# Palet Songke

Hitam hangus, merah tenun, emas tua. Terinspirasi kain songke Manggarai: dasar gelap, benang merah dan emas, motif belah ketupat.

Suasana: tegas, hangat, berakar. Cocok untuk renungan, opini, dan konten bernuansa Flores.

---

## 1. Warna

| Peran | Nama | Hex | Pemakaian |
|---|---|---|---|
| Latar | Hitam hangus | `#16110E` | Latar semua slide dan frame video |
| Teks utama | Gading | `#F3EADA` | Judul dan kata-kata penting |
| Teks isi | Gading redup | `#CFC5B3` | Paragraf, keterangan |
| Aksen utama | Merah tenun | `#C8483A` | Kata kunci pada judul besar |
| Aksen motif | Emas tua | `#B58A3C` | Pita motif, garis, referensi ayat |

### Takaran
- Hitam hangus ±70%
- Gading ±22%
- Merah tenun ±5%
- Emas tua ±3%

Merah hanya dipakai di titik penting. Kalau merah tersebar di mana-mana, kesan tegasnya hilang.

### Catatan keterbacaan
- Merah tenun di atas hitam hangus kontrasnya sekitar 4:1. Pakai **hanya untuk teks besar** (judul), jangan untuk paragraf kecil.
- Emas tua di atas hitam hangus kontrasnya sekitar 6:1. Aman untuk teks kecil seperti referensi ayat.
- Gading di atas hitam hangus sangat tinggi. Aman untuk semua teks.

---

## 2. Font

| Peran | Font | Gaya |
|---|---|---|
| Judul | **Anton** (alternatif: Bebas Neue, Oswald Bold) | Huruf kapital, rapat, tebal |
| Isi | **DM Sans** (alternatif: Plus Jakarta Sans) | Regular 400, Medium 500 |

Semua tersedia gratis di Google Fonts.

### Aturan tipografi
- Judul: huruf kapital, line-height 1.0 sampai 1.05.
- Satu kata atau frasa kunci pada judul diberi warna merah tenun, sisanya gading.
- Isi: maksimal sekitar 30 karakter per baris pada slide, line-height 1.5.
- Rata kiri. Jangan rata tengah kecuali slide penutup.

---

## 3. Motif

Pita belah ketupat di tepi bawah slide, tinggi ±7% dari slide, warna emas tua. Ini satu-satunya dekorasi. Jangan tambah ornamen lain.

```svg
<pattern id="belah" width="28" height="28" patternUnits="userSpaceOnUse">
  <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M14 9 L19 14 L14 19 L9 14 Z" fill="currentColor"/>
</pattern>
```

---

## 4. Variabel CSS

```css
:root {
  --bg: #16110E;
  --text: #F3EADA;
  --text-2: #CFC5B3;
  --accent: #C8483A;
  --motif: #B58A3C;
  --font-head: 'Anton', 'Bebas Neue', Impact, sans-serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
}
```

---

## 5. Aturan carousel dan video

- Tidak ada teks identitas atau titik penanda halaman di bagian bawah slide. Carousel tidak boleh terasa seperti presentasi.
- Nama penulis hanya muncul di slide terakhir.
- Satu gagasan per slide. Judul maksimal tiga baris.

---

## 6. Perintah siap tempel

> Gunakan palet Songke: latar #16110E, teks #F3EADA, isi #CFC5B3, aksen kata kunci #C8483A, motif dan referensi #B58A3C. Judul Anton huruf kapital, isi DM Sans, rata kiri. Tambahkan pita motif belah ketupat emas tua di tepi bawah. Jangan beri teks identitas atau nomor halaman. Nama penulis hanya di slide terakhir.
