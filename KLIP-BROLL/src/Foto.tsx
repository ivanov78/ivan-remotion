// Foto profesional dengan judul di bidang marun (layout 1, disetujui pengguna).
// Foto: public/foto/binusian-pro-v2.png (1080 x 1920). Tulisan hanya "Binusian".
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
  berkas: "foto/binusian-pro-v2.png",
  tulisan: "Binusian",
  /** Warna diambil dari foto: marun blazer dan krem celana. */
  marun: "#542F49",
  krem: "#F7EDE8",
  fontSize: 170,
  /** Bidang berada di dalam area aman (x 120-780, y 290-1248). */
  bidang: { x: 130, bawah: 1236, lebar: 640, tinggi: 200 },
};

const klem = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const Foto: React.FC = () => {
  const frame = useCurrentFrame();
  const { bidang } = FOTO;

  // Foto bergerak sangat pelan supaya terasa hidup.
  const zoom = interpolate(frame, [0, 150], [1.0, 1.025], klem);

  // Frame 0-11: bidang terbuka dari kiri ke kanan.
  const buka = interpolate(frame, [0, 11], [0, 1], {
    ...klem,
    easing: Easing.out(Easing.cubic),
  });

  // Frame 6-21: tulisan muncul sambil naik 12 px.
  const masuk = interpolate(frame, [6, 21], [0, 1], {
    ...klem,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0b0a", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: "50% 45%" }}>
        <Img
          src={staticFile(FOTO.berkas)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Vinyet lembut agar perhatian ke orangnya. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 100% 85% at 50% 42%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.38) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: bidang.x,
          top: bidang.bawah - bidang.tinggi,
          width: bidang.lebar,
          height: bidang.tinggi,
          background: FOTO.marun,
          opacity: 0.94,
          borderRadius: 14,
          transformOrigin: "left center",
          scale: `${buka} 1`,
          boxShadow: "0 18px 50px rgba(0,0,0,0.35)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: bidang.x,
          top: bidang.bawah - bidang.tinggi,
          width: bidang.lebar,
          height: bidang.tinggi,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: masuk,
          translate: `0px ${(1 - masuk) * 12}px`,
          fontFamily: anton,
          fontSize: FOTO.fontSize,
          lineHeight: 1,
          letterSpacing: 3,
          color: FOTO.krem,
        }}
      >
        {FOTO.tulisan}
      </div>
    </AbsoluteFill>
  );
};
