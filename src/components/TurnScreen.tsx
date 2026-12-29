import { questionCount, tally, worth, type Game } from "../game";
import { quiz } from "../quiz";

export function TurnScreen({ game, onShow }: { game: Game; onShow: () => void }) {
  const step = game.steps[game.at];
  const player = quiz.players[step.player];
  const { correct, wrong } = tally(game, step.player);
  return (
    <main id="stage" className={player.name.length > 9 ? "turn long" : "turn"}>
      <p className="lead">
        {step.isSuper ? "Супер-игра" : "Отвечает"}, вопрос {step.round + 1} из {questionCount(game, step)}
      </p>
      <h2>{player.name}</h2>
      <p className="topic">
        {step.isSuper && `Чужая тема: ${quiz.players[step.source].name}, `}
        {worth(step)} очков
      </p>
      <p className="lead">
        Верных ответов: {correct}, ошибок: {wrong}
      </p>
      <button type="button" className="go" data-main onClick={onShow}>
        Показать вопрос
      </button>
    </main>
  );
}
