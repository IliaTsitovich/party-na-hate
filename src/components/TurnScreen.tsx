import { worth, type Step } from "../game";
import { quiz } from "../quiz";

export function TurnScreen({ step, onShow }: { step: Step; onShow: () => void }) {
  const player = quiz.players[step.player];
  return (
    <main id="stage" className={player.name.length > 9 ? "turn long" : "turn"}>
      <p className="lead">
        Отвечает, вопрос {step.question + 1} из {player.questions.length}
      </p>
      <h2>{player.name}</h2>
      <p className="topic">
        {player.topic}, {worth(step.question)} очков
      </p>
      <button type="button" className="go" data-main onClick={onShow}>
        Показать вопрос
      </button>
    </main>
  );
}
