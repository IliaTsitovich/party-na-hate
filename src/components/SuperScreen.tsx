import { questionCount, type Game } from "../game";
import { quiz } from "../quiz";

export function SuperScreen({ game, onStart }: { game: Game; onStart: () => void }) {
  const count = questionCount(game, game.steps[game.at]);
  return (
    <main id="stage" className="turn super">
      <h2>Супер-игра</h2>
      <p className="topic">Теперь отвечаем на вопросы из чужих тем</p>
      <p className="lead">
        Вопросов на каждого: {count}. За верный ответ {quiz.superPoints} очков, так что догнать лидера ещё можно.
      </p>
      <button type="button" className="go" data-main onClick={onStart}>
        Поехали
      </button>
    </main>
  );
}
