import type { Game } from "../game";

/** Высота провода в процентах, три провиса на всю ширину */
const wire = (x: number) => 18 + 34 * Math.abs(Math.sin(x * Math.PI * 3));
const PATH = Array.from({ length: 91 }, (_, i) => `${i ? "L" : "M"}${(i / 0.9).toFixed(2)} ${wire(i / 90).toFixed(2)}`).join("");

function bulbState(game: Game | null, i: number) {
  if (!game) return i % 2 ? "ok" : "now";
  const result = game.results[i];
  if (result) return result.correct ? "ok" : "no";
  return i === game.at ? "now" : "";
}

/** Одна лампочка = один вопрос */
export function Garland({ game }: { game: Game | null }) {
  const count = game ? game.steps.length : 16;
  return (
    <header id="garland" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="wire" d={PATH} />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const x = (i + 0.5) / count;
        return (
          <div
            key={i}
            className={`bulb ${bulbState(game, i)}`}
            style={{ left: `${x * 100}%`, top: `calc(${wire(x)}% + .3 * var(--u))` }}
          />
        );
      })}
    </header>
  );
}
