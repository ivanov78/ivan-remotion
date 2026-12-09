// Foto dengan efek (warna hangat, cahaya, vinyet) dan satu tulisan.
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

const anton = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
}).fontFamily;

export const FOTO = {
  berkas: "foto/binusian.jpg",
  tulisan: "Binusian",
  /** Bagian foto yang dijaga saat dipotong ke 1080 x 1920. */
  posisi: "50% 62%",
};

const klem = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const Foto: React.FC = () => {
  const frame = useCurrentFrame();

  // Foto diperbesar pelan-pelan.
  const zoom = interpolate(frame, [0, 150], [1.0, 1.04], klem);

  // Tulisan naik dan muncul.
  const masuk = interpolate(frame, [14, 38], [0, 1], {
    ...klem,
    easing: Easing.out(Easing.cubic),
  });

  // Kilau cahaya melintasi tulisan sekali.
  const kilau = interpolate(frame, [44, 84], [-30, 130], {
    ...klem,
    easing: Easing.inOut(Easing.quad),
  });

  // Garis emas memanjang.
  const garis = interpolate(frame, [30, 62], [0, 1], {
    ...klem,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0b0a", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: "50% 55%" }}>
        <Img
          src={staticFile(FOTO.berkas)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: FOTO.posisi,
            filter: "contrast(1.08) saturate(1.12) brightness(1.03)",
          }}
        />
      </AbsoluteFill>

      {/* Cahaya hangat dari kiri atas. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 12% 4%, rgba(255,205,130,0.55), rgba(255,205,130,0) 70%)",
          mixBlendMode: "soft-light",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(160deg, rgba(255,190,110,0.16), rgba(120,30,50,0.14))",
          mixBlendMode: "overlay",
        }}
      />

      {/* Vinyet. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 95% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Bayangan bawah agar tulisan terbaca. */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(10,6,6,0.82) 0%, rgba(10,6,6,0.5) 18%, rgba(10,6,6,0) 40%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 250,
          opacity: masuk,
          translate: `0px ${(1 - masuk) * 50}px`,
          filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.6))",
        }}
      >
        <div
          style={{
            position: "relative",
            fontFamily: anton,
            fontSize: 230,
            lineHeight: 1,
            letterSpacing: 4,
            color: "#FFF8EC",
            backgroundImage: `linear-gradient(105deg, #FFF8EC ${kilau - 14}%, #FFE2A0 ${kilau}%, #FFF8EC ${kilau + 14}%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {FOTO.tulisan}
        </div>
        <div
          style={{
            marginTop: 14,
            height: 10,
            width: 520,
            borderRadius: 6,
            background: "#E3A63A",
            transformOrigin: "left center",
            scale: `${garis} 1`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
