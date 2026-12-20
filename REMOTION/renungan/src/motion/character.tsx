import type { ReactNode } from "react";
import { useLocalMs, useMotion, type Timing } from "./time";
type Part = { children: ReactNode };
export function LivingCharacter({
  children,
  eyes,
  eyeY = 0,
  breath = 5,
  blinkMs = 3200,
}: Part & {
  eyes?: ReactNode;
  eyeY?: number;
  breath?: number;
  blinkMs?: number;
}) {
  const ms = useLocalMs();
  const open =
    blinkMs > 0
      ? Math.min(1, Math.abs((ms % blinkMs) - blinkMs * 0.55) / 95)
      : 1;
  return (
    <g
      transform={
        "translate(0 " + -breath * Math.sin((ms * Math.PI) / 3600) ** 2 + ")"
      }
    >
      {children}
      <g
        transform={
          "translate(0 " +
          eyeY +
          ") scale(1 " +
          open +
          ") translate(0 " +
          -eyeY +
          ")"
        }
      >
        {eyes}
      </g>
    </g>
  );
}
export function HandGesture({
  children,
  x,
  y,
  from = 0,
  to,
  ...time
}: Timing & Part & { x: number; y: number; from?: number; to: number }) {
  const deg = from + (to - from) * useMotion(time);
  return (
    <g transform={"rotate(" + deg + " " + x + " " + y + ")"}>{children}</g>
  );
}
