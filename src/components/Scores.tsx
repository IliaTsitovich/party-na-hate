import { score, type Game } from "../game";
import { quiz } from "../quiz";

export function Scores({ game, onStop }: { game: Game; onStop: () => void }) {
  const current = game.phase === "super" ? -1 : game.steps[game.at].player;
  return (
    <footer id="scores">
      <div className="list">
        {game.players.map((p) => (
          <div key={p} className={p === current ? "now" : ""}>
            {quiz.players[p].name}
            <b>{score(game, p)}</b>
          </div>
        ))}
      </div>
      <button type="button" className="stop" onClick={onStop}>
        Закончить игру
      </button>
    </footer>
  );
}
