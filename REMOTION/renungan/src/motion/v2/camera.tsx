import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
export type CameraPose = {
  x: number;
  y: number;
  z: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  focal?: number;
};
// Pusat koordinat dunia di tengah komposisi. Kamera bergerak ke arah -Z.
export function Camera3D({
  x,
  y,
  z,
  yaw = 0,
  pitch = 0,
  roll = 0,
  focal = 1600,
  children,
}: CameraPose & { children: ReactNode }) {
  return (
    <AbsoluteFill
      style={{
        perspective: focal,
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `translateZ(${focal}px) rotateZ(${-roll}deg) rotateX(${-pitch}deg) rotateY(${-yaw}deg) translate3d(${-x}px,${-y}px,${-z}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
export function Plane3D({
  z,
  x = 0,
  y = 0,
  yaw = 0,
  scale = 1,
  children,
}: {
  z: number;
  x?: number;
  y?: number;
  yaw?: number;
  scale?: number;
  children: ReactNode;
}) {
  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px,${y}px,${z}px) rotateY(${yaw}deg) scale(${scale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}
