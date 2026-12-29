import { score, type Game } from "../game";
import { quiz } from "../quiz";

function penalties(n: number) {
  if (n === 0) return "без штрафов";
  const last = n % 10;
  const teen = n % 100 >= 11 && n % 100 <= 14;
  if (last === 1 && !teen) return `${n} штраф`;
  return last >= 2 && last <= 4 && !teen ? `${n} штрафа` : `${n} штрафов`;
}

interface Props {
  game: Game;
  onHome: () => void;
  /** Есть, только если игру остановили раньше времени */
  onContinue?: () => void;
}

export function FinalScreen({ game, onHome, onContinue }: Props) {
  const rows = game.players
    .map((p) => ({
      name: quiz.players[p].name,
      points: score(game, p),
      misses: game.results.filter((r) => r.player === p && !r.correct).length,
    }))
    .sort((a, b) => b.points - a.points);
  const winners = rows.filter((r) => r.points === rows[0].points).map((r) => r.name);

  let title = `Победа: ${winners[0]}`;
  if (!game.results.length) title = "Ещё никто не ответил";
  else if (rows[0].points === 0) title = "Победили напитки";
  else if (winners.length > 1) title = `Ничья: ${winners.join(", ")}`;

  return (
    <main id="stage" className="final">
      <h1>{title}</h1>
      <div className={rows.length > 6 ? "table two" : "table"}>
        {rows.map((row) => (
          <div key={row.name} className="place">
            <b>{1 + rows.filter((r) => r.points > row.points).length}</b>
            <div>{row.name}</div>
            <span>{penalties(row.misses)}</span>
            <b>{row.points}</b>
          </div>
        ))}
      </div>
      <div className="row">
        <button type="button" className="go" onClick={onHome}>
          На главный экран
        </button>
        {onContinue && (
          <button type="button" className="quiet" onClick={onContinue}>
            Вернуться в игру
          </button>
        )}
      </div>
    </main>
  );
}
