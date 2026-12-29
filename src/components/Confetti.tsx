import { useState, type CSSProperties } from "react";

const COLORS = ["#ff8f1f", "#7fe0a0", "#e0364f", "#eef7f2"];

export function Confetti({ count }: { count: number }) {
  const [bits] = useState<CSSProperties[]>(() =>
    Array.from({ length: count }, (_, i) => ({
      left: `${Math.random() * 100}vw`,
      background: COLORS[i % COLORS.length],
      animationDuration: `${1.8 + Math.random() * 2}s`,
      animationDelay: `${Math.random() * 0.5}s`,
    })),
  );
  return (
    <div aria-hidden="true">
      {bits.map((style, i) => (
        <div key={i} className="bit" style={style} />
      ))}
    </div>
  );
}
