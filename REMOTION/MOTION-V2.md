# Motion Library v2 • Karakter dan ruang

Buka MotionDemoV2 di Remotion Studio. [Kode demo](renungan/src/motion/v2/Demo.tsx) menggunakan [ekspor v2](renungan/src/motion/v2/index.ts) dan helper waktu v1. Komposisi lama tetap memakai impor asalnya. Ikuti [panduan bersama](MOTION-GUIDE.md) dan [serah terima](HANDOFF.md).

## Contoh dari src/Contoh.tsx

```tsx
import { Camera3D, Plane3D, JointedCharacter } from "./motion/v2";
import { useMotion } from "./motion";

export function Contoh() {
  const p = useMotion({startMs: 400, durationMs: 1800});
  const c = 1-p;
  return (
    <Camera3D x={0} y={-100*p} z={1700-250*p}>
      <Plane3D z={-450} scale={1.65}>
        <div style={{height:"100%", background:"#ffe6a5"}} />
      </Plane3D>
      <Plane3D z={0}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <g transform="translate(412 1080)">
            <JointedCharacter
              front={{shoulder:79-56*p, elbow:-105+38*p, wrist:26+14*p, curl:[c,c,c,c,c]}}
              face={{smile:p, gazeX:0.8, gazeY:0.6-p}}
              head={10-15*p} wind={0.9}
            />
          </g>
        </svg>
      </Plane3D>
    </Camera3D>
  );
}
```

## Kontrak antara ilustrator dan pembuat gerak

| Komponen | Pengaturan |
| --- | --- |
| JointedCharacter | Titik asal SVG di panggul. torso dan head dalam derajat. front dan back mengatur lengan dekat dan jauh dengan shoulder, elbow, wrist. Sudut relatif terhadap sendi induk, positif searah jarum jam. Lengan lurus ke kanan pada 0°. |
| Kaki pada JointedCharacter | nearLeg dan farLeg memuat hip, knee dan ankle. Sudut 0° menunjuk ke bawah. Atur ankle untuk menjaga telapak mendatar. Tidak ada penanaman kaki otomatis. |
| ExpressiveFace | smile dari −1 hingga 1, gazeX dan gazeY dari −1 hingga 1, blink dan open dari 0 hingga 1, brow sekitar −1 hingga 1. Sumbu Y positif ke bawah. Masukkan lewat face atau pakai sendiri di SVG. |
| FingerHand | curl berisi lima nilai 0 terbuka hingga 1 menggenggam dari ibu jari sampai kelingking. Empat jari memakai tiga ruas, ibu jari dua. object mengikuti telapak di bawah ibu jari. Pisahkan benda dari grup tangan ketika terlepas. |
| WovenCloth | Kain SVG 5 × 17 titik dengan baris atas tetap, gravitasi, redaman, angin dan batas panjang. wind 0 mematikan angin, 1 ke kiri, negatif ke kanan. base dan thread menentukan warna. clothAt menerima detik lokal dan angin konstan. Tidak ada deteksi tabrakan dengan tubuh. |
| Camera3D | Pusat dunia di tengah gambar. X ke kanan, Y ke bawah, Z mendekati penonton. Kamera menghadap −Z. focal dan posisi dalam piksel. yaw, pitch dan roll dalam derajat. Pada z 1600 dan focal 1600 bidang z 0 tampil 1:1 tanpa rotasi. |
| Plane3D | Bidang HTML atau SVG pada x, y, z dengan yaw dan scale. Susun dari jauh ke dekat. Pastikan z bidang di depan kamera sepanjang gerak. Periksa tepi latar saat rotasi. |

Kamera memakai perspektif CSS 3D dengan bidang ilustrasi datar. Karakter memakai rotasi sendi SVG dua dimensi. Untuk tampilan dari belakang diperlukan ilustrasi tambahan. Pada contoh, kupu-kupu memakai posisi tangan pada saat lepas. Sesuaikan transformasinya jika mengubah pose.

## Uji ulang

Dari renungan, jalankan npm run lint. Pilih nama berkas baru setiap kali merender. Gunakan jumlah proses yang sama ketika membandingkan isi video.

    npx remotion render MotionDemoV2 out/demo-v2-baru.mp4 --concurrency=4
    npx remotion render MotionDemo out/uji-v1-baru.mp4 --concurrency=4
    ffmpeg -v error -i out/uji-v1-baru.mp4 -map 0:v -f hash -hash SHA256 -

Periksa bingkai 16, 158, 231 dan 335 untuk pose awal, telapak terbuka, tatapan dan posisi akhir. Cek juga perpindahan sekitar 5,52 detik ketika kupu-kupu mulai terbang. Simulasi kain memakai langkah tetap 60 Hz dan mengulang dari awal saat mundur. Batasi tiap adegan dengan Sequence agar lompatan waktu tetap ringan.
