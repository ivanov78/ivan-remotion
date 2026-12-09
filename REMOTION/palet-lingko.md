# Palet Lingko

Hijau tua, emas padi, kapas. Terinspirasi lingko, sawah berpola jaring laba-laba di dataran tinggi Manggarai.

Suasana: teduh, subur, tenang namun tetap tegas. Cocok untuk renungan tentang syukur, pertumbuhan, alam, dan kehidupan desa.

---

## 1. Warna

| Peran | Nama | Hex | Pemakaian |
|---|---|---|---|
| Latar | Hijau lingko | `#0F2219` | Latar semua slide dan frame video |
| Teks utama | Kapas | `#EEF0E2` | Judul dan kata-kata penting |
| Teks isi | Kapas redup | `#BFC9B4` | Paragraf, keterangan |
| Aksen utama | Emas padi | `#D6A63A` | Kata kunci pada judul besar, referensi ayat |
| Aksen motif | Hijau daun | `#6F8F4E` | Pita motif, garis |

### Takaran
- Hijau lingko ±70%
- Kapas ±22%
- Emas padi ±5%
- Hijau daun ±3%

### Catatan keterbacaan
- Emas padi di atas hijau lingko kontrasnya sekitar 7:1. Aman untuk judul maupun teks kecil.
- Hijau daun di atas hijau lingko kontrasnya sekitar 4.5:1. Cukup untuk motif dan garis, jangan dipakai untuk paragraf.
- Kapas di atas hijau lingko sangat tinggi. Aman untuk semua teks.

---

## 2. Font

| Peran | Font | Gaya |
|---|---|---|
| Judul | **Anton** (alternatif: Bebas Neue, Oswald Bold) | Huruf kapital, rapat, tebal |
| Isi | **DM Sans** (alternatif: Plus Jakarta Sans) | Regular 400, Medium 500 |

Semua tersedia gratis di Google Fonts.

### Aturan tipografi
- Judul: huruf kapital, line-height 1.0 sampai 1.05.
- Satu kata atau frasa kunci pada judul diberi warna emas padi, sisanya kapas.
- Isi: maksimal sekitar 30 karakter per baris pada slide, line-height 1.5.
- Rata kiri. Jangan rata tengah kecuali slide penutup.

---

## 3. Motif

Pita belah ketupat di tepi bawah slide, tinggi ±7% dari slide, warna hijau daun. Ini satu-satunya dekorasi.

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
  --bg: #0F2219;
  --text: #EEF0E2;
  --text-2: #BFC9B4;
  --accent: #D6A63A;
  --motif: #6F8F4E;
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

> Gunakan palet Lingko: latar #0F2219, teks #EEF0E2, isi #BFC9B4, aksen kata kunci #D6A63A, motif #6F8F4E. Judul Anton huruf kapital, isi DM Sans, rata kiri. Tambahkan pita motif belah ketupat hijau daun di tepi bawah. Jangan beri teks identitas atau nomor halaman. Nama penulis hanya di slide terakhir.
