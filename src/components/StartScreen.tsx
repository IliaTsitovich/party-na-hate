import { useState } from "react";
import { quiz } from "../quiz";

interface Props {
  onStart: (players: number[]) => void;
  onFullscreen: () => void;
}

export function StartScreen({ onStart, onFullscreen }: Props) {
  const [away, setAway] = useState<number[]>([]);
  const present = quiz.players.map((_, i) => i).filter((i) => !away.includes(i));

  const toggle = (i: number) =>
    setAway((list) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]));

  return (
    <main id="stage" className="start">
      <h1>{quiz.title}</h1>
      <p className="lead">
        За верный ответ очки, за ошибку на выбор: выпить или выполнить задание. Если кого-то нет за
        столом, нажми на имя, и игра его пропустит.
      </p>
      <div className="roster">
        {quiz.players.map((player, i) => (
          <button key={i} type="button" className="who" aria-pressed={!away.includes(i)} onClick={() => toggle(i)}>
            <b>{player.name}</b>
            <span>{player.topic}</span>
          </button>
        ))}
      </div>
      <div className="row">
        <button type="button" className="go" data-main disabled={!present.length} onClick={() => onStart(present)}>
          Начать игру
        </button>
        <button type="button" className="quiet" onClick={onFullscreen}>
          На весь экран
        </button>
      </div>
    </main>
  );
}
