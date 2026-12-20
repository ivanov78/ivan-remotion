# Katalog Motion Library

## Audio Library v1

[Katalog suara](renungan/public/audio-v1/index.html) dan [panduan campuran](AUDIO-V1.md). Impor AudioMix atau AudioLayer dari `./audio` untuk file di src. Petik Fajar merupakan pilihan awal demo AudioLibraryV1.

## Pustaka karakter tetap

Gunakan [panduan karakter](KARAKTER.md) untuk memilih ID, busana, emosi dan sudut. Impor Tokoh dan Potret dari `./karakter` untuk file di src. Lihat KatalogTokoh, LembarTokoh, LembarSudut dan LembarEmosi di Remotion Studio.

## V2 • Karakter, kain dan kamera

Lihat [panduan v2 dan contoh kode](MOTION-V2.md). Impor Camera3D, Plane3D, JointedCharacter, ExpressiveFace, FingerHand dan WovenCloth dari `./motion/v2` untuk file di src. Komposisi contoh bernama MotionDemoV2.

## V1 • Komponen dasar

Impor dari [src/motion/index.ts](renungan/src/motion/index.ts). Contoh ketiga adegan ada di [Demo.tsx](renungan/src/motion/Demo.tsx). HTML menggunakan wadah berposisi relatif atau AbsoluteFill. Komponen SVG harus berada di dalam svg. Waktu dihitung dari awal Sequence terdekat.

| Ekspor | Ruang | Cara pakai |
| --- | --- | --- |
| CinematicCamera | HTML | Bungkus adegan. zoom adalah pengali akhir, x dan y piksel akhir, origin titik pusat CSS. |
| ParallaxScene | HTML | layers berisi id unik, depth dan content dari belakang ke depan. travel adalah jarak horizontal dalam piksel pada depth 1. |
| FocusPull | HTML | from dan to adalah radius blur dalam piksel. Gunakan pada satu lapisan. |
| DivineLight | HTML | x dan y dalam persen, color warna CSS, strength 0–1. |
| FloatingDust | HTML | count jumlah partikel, seed string tetap, color warna partikel. |
| PaperTexture | HTML | opacity mengatur tekstur kertas statis. |
| CandleFlame | SVG | x dan y adalah ujung sumbu, size pengali ukuran. |
| LivingCharacter | SVG | children tubuh tanpa mata, eyes berisi mata, eyeY pusat mata, breath jarak naik, blinkMs periode kedip. |
| HandGesture | SVG | x dan y pusat rotasi, from dan to sudut dalam derajat. Bungkus lengan serta properti. |
| EmotionalText | HTML | Teks Lora untuk krem, size dalam piksel dan color untuk warna. |
| SongkeTransition | HTML | Bungkus adegan masuk untuk sapuan belah ketupat. |
| LingkoReveal | HTML | Bungkus adegan masuk untuk bukaan radial. |
| AudioReactive | HTML | levels berisi amplitudo 0–1 per bingkai lokal. amount mengatur tambahan skala maksimum. |
| InkReveal | SVG | Alias Draw dari anim.tsx. d jalur SVG, at milidetik, dur **bingkai**, stroke dan width opsional. |
| Handwriting | HTML | Alias Tulis dari nazaret/alat.tsx. seg berupa daftar {t,w?,tanda?}, mulai dan durasi dalam milidetik, ukuran dalam piksel. |

## Waktu

Kamera, parallax, fokus, cahaya, gestur, teks dan kedua transisi menerima startMs dan durationMs dengan nilai awal 0 dan 800. Gunakan useLocalMs(), useMotion({startMs,durationMs}) atau progress(ms,startMs,durationMs) untuk efek baru. Gunakan useCurrentFrame dan fps komposisi. Kedua alias lama mengikuti FPS proyek 30. Gunakan nilai tetap untuk seed. Hindari timer, jam sistem dan Math.random.

## Contoh di src/Contoh.tsx

```tsx
import { AbsoluteFill } from "remotion";
import { CandleFlame, CinematicCamera, FloatingDust } from "./motion";
import { C } from "./theme";

export function Contoh() {
  return (
    <AbsoluteFill style={{backgroundColor: C.ink}}>
      <CinematicCamera zoom={1.05} durationMs={4000}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <CandleFlame x={540} y={960} size={2} />
        </svg>
        <FloatingDust seed="lilin" />
      </CinematicCamera>
    </AbsoluteFill>
  );
}
```

## Gerak mengikuti suara

Jalankan sekali dari renungan dengan FFmpeg di PATH. Ganti nama file tujuan untuk setiap versi. Skrip menolak menimpa hasil.

    node motion-levels.mjs out/suara-romo/surat-nazaret-rapi.wav src/level-nazaret.json 30

Impor JSON sebagai levels dari src. Gunakan `<AudioReactive levels={levels} amount={0.02}>…</AudioReactive>` dengan rekaman yang sama di timeline. Jika Sequence dimulai di bingkai 90 rekaman, berikan levels.slice(90). Komponen ini hanya mengendalikan gerak. Pasang trek audio secara terpisah. Demo tanpa suara memakai data simulasi. Untuk banyak pembungkus SVG, beri ID gradien unik per lapisan yang tampil bersamaan.
