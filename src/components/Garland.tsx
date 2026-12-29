import type { CSSProperties } from "react";
import type { Game } from "../game";
import { useSwing } from "./useSwing";

/** Высота провода в процентах, три провиса на всю ширину */
const wire = (x: number) => 18 + 34 * Math.abs(Math.sin(x * Math.PI * 3));
const PATH = Array.from({ length: 91 }, (_, i) => `${i ? "L" : "M"}${(i / 0.9).toFixed(2)} ${wire(i / 90).toFixed(2)}`).join("");

function bulbState(game: Game | null, i: number) {
  if (!game) return i % 2 ? "ok" : "now";
  const result = game.results[i];
  if (result) return result.correct ? "ok" : "no";
  return i === game.at ? "now" : "";
}

/** Одна лампочка = один вопрос. Лампочки мигают вразнобой и качаются от курсора. */
export function Garland({ game }: { game: Game | null }) {
  const count = game ? game.steps.length : 16;
  const points = Array.from({ length: count }, (_, i) => {
    const x = (i + 0.5) / count;
    return { x, y: wire(x) / 100 };
  });
  const container = useSwing(points);
  // чем больше вопросов, тем мельче лампочки, чтобы не налезали друг на друга
  const size = { "--bulb": Math.min(1, 47 / count) } as CSSProperties;

  return (
    <header id="garland" ref={container} style={size} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="wire" d={PATH} />
      </svg>
      {points.map(({ x, y }, i) => (
        <div
          key={i}
          className={`bulb ${bulbState(game, i)}`}
          style={{
            left: `${x * 100}%`,
            top: `calc(${y * 100}% + .3 * var(--u))`,
            animationDuration: `${1.4 + ((i * 7) % 5) * 0.35}s`,
            animationDelay: `${-((i * 13) % 11) * 0.3}s`,
          }}
        />
      ))}
    </header>
  );
}
