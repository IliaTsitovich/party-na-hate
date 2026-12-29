import { useEffect, useEffectEvent, useState } from "react";
import { questionOf, worth, type Result, type Step } from "../game";
import { quiz } from "../quiz";
import type { Gift } from "../types";
import { GiftCard } from "./GiftCard";
import { MemeTask } from "./MemeTask";
import { playTick } from "../sound";

const images = import.meta.glob<string>("../assets/images/*", { eager: true, query: "?inline", import: "default" });

interface Props {
  step: Step;
  result: Result | undefined;
  gift: Gift | undefined;
  isLast: boolean;
  onAnswer: (choice: number | null) => void;
  onNext: () => void;
}

export function QuestionScreen({ step, result, gift, isLast, onAnswer, onNext }: Props) {
  const player = quiz.players[step.player];
  const question = questionOf(step);
  const answers = [question.correct, ...question.wrong];
  const image = question.image && images[`../assets/images/${question.image}`];

  const [left, setLeft] = useState(quiz.timer);
  const [paused, setPaused] = useState(false);
  const open = !result;
  const ticking = open && quiz.timer > 0 && !paused;

  const tick = useEffectEvent(() => {
    const now = left - 1;
    setLeft(now);
    if (now <= 0) onAnswer(null);
    else if (now <= 5) playTick();
  });
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  // 1–4: ответ, пробел: пауза
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-4]$/.test(e.key)) onAnswer(step.order[Number(e.key) - 1]);
    else if (e.code === "Space" && quiz.timer > 0) {
      e.preventDefault();
      setPaused(!paused);
    }
  });
  useEffect(() => {
    if (!open) return;
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, [open]);

  const size = question.text.length > 130 ? "long" : question.text.length > 55 ? "mid" : "";

  return (
    <main id="stage" className={image || question.emoji ? "ask pic" : "ask"}>
      <div className="qhead">
        <div>
          <b>{player.name}</b> · {worth(step)} очков
          {step.isSuper && ` · чужая тема: ${quiz.players[step.source].name}`}
        </div>
        {open && quiz.timer > 0 && (
          <button
            type="button"
            title="Пауза"
            className={`clock ${left <= 5 ? "hot" : ""} ${paused ? "paused" : ""}`}
            onClick={() => setPaused(!paused)}
          >
            {left}
          </button>
        )}
      </div>
      {image ? (
        <img className="photo" src={image} alt="" />
      ) : (
        question.emoji && (
          <div className="photo emoji" aria-hidden="true">
            {question.emoji}
          </div>
        )
      )}
      <h2 className={`question ${size}`}>{question.text}</h2>
      <div className="answers">
        {step.order.map((choice, i) => {
          const state = !result ? "" : choice === 0 ? "right" : choice === result.choice ? "wrong" : "dim";
          const mark = state === "right" ? "✓" : state === "wrong" ? "✕" : i + 1;
          return (
            <button key={choice} type="button" className={`answer ${state}`} disabled={!open} onClick={() => onAnswer(choice)}>
              <i>{mark}</i>
              <span>{answers[choice]}</span>
            </button>
          );
        })}
      </div>
      {result ? <Verdict result={result} gift={gift} isLast={isLast} onNext={onNext} /> : <Hint />}
    </main>
  );
}

function Hint() {
  return (
    <div className="verdict">
      <p className="lead">
        Нажми на ответ или клавишу 1–4.{quiz.timer > 0 && " Пробел ставит таймер на паузу."}
      </p>
    </div>
  );
}

function Verdict({ result, gift, isLast, onNext }: Pick<Props, "gift" | "isLast" | "onNext"> & { result: Result }) {
  return (
    <div className={`verdict ${result.correct ? "ok" : "no"}`}>
      <div className="outcome">
        {result.penalty ? (
          <>
            <div className="lead">{result.choice === null ? "Время вышло." : "Неверно."} Выбирай штраф:</div>
            <div className="choice">
              <b className="drink">{result.penalty.drink}</b>
              <span>или</span>
              {result.penalty.meme === undefined ? (
                <b>{result.penalty.task}</b>
              ) : (
                <MemeTask meme={quiz.memes[result.penalty.meme]} />
              )}
            </div>
          </>
        ) : (
          <>
            <div className="big">Верно, +{result.points}</div>
            {gift ? <GiftCard gift={gift} /> : <div className="lead">Штрафа нет, можно выдохнуть</div>}
          </>
        )}
      </div>
      <button type="button" className="go" data-main onClick={onNext}>
        {isLast ? "Итоги" : "Дальше"}
      </button>
    </div>
  );
}
