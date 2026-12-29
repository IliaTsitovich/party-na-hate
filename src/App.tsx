import { useEffect, useState } from "react";
import { Confetti } from "./components/Confetti";
import { FinalScreen } from "./components/FinalScreen";
import { Garland } from "./components/Garland";
import { QuestionScreen } from "./components/QuestionScreen";
import { Scores } from "./components/Scores";
import { StartScreen } from "./components/StartScreen";
import { SuperScreen } from "./components/SuperScreen";
import { TurnScreen } from "./components/TurnScreen";
import { answer, earnedGift, loadGame, newGame, next, saveGame, type Game } from "./game";
import { playCorrect, playWrong } from "./sound";

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}

export function App() {
  const [game, setGame] = useState<Game | null>(loadGame);
  const [stopped, setStopped] = useState(false);

  useEffect(() => saveGame(game), [game]);

  // F: на весь экран. Enter или пробел: главная кнопка экрана.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (e.code === "KeyF") return toggleFullscreen();
      if (e.key !== "Enter" && e.code !== "Space") return;
      const focused = document.activeElement;
      if (focused instanceof HTMLButtonElement && !focused.disabled) return; // кнопка сработает сама
      const scope = document.querySelector("dialog[open]") ?? document;
      const main = scope.querySelector<HTMLButtonElement>("[data-main]");
      if (main) {
        e.preventDefault();
        main.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleAnswer(choice: number | null) {
    if (!game) return;
    const updated = answer(game, choice);
    if (updated === game) return;
    if (updated.results[game.at].correct) playCorrect();
    else playWrong();
    setGame(updated);
  }

  function goHome() {
    setGame(null);
    setStopped(false);
  }

  const finished = stopped || game?.phase === "final";

  let screen;
  if (!game) {
    screen = <StartScreen onStart={(players, count) => setGame(newGame(players, count))} onFullscreen={toggleFullscreen} />;
  } else if (finished) {
    screen = <FinalScreen game={game} onHome={goHome} onContinue={stopped ? () => setStopped(false) : undefined} />;
  } else if (game.phase === "turn") {
    screen = <TurnScreen game={game} onShow={() => setGame({ ...game, phase: "question" })} />;
  } else if (game.phase === "super") {
    screen = <SuperScreen game={game} onStart={() => setGame({ ...game, phase: "turn" })} />;
  } else {
    screen = (
      <QuestionScreen
        key={game.at}
        step={game.steps[game.at]}
        result={game.results[game.at]}
        gift={earnedGift(game)}
        isLast={game.at === game.steps.length - 1}
        onAnswer={handleAnswer}
        onNext={() => setGame(next(game))}
      />
    );
  }

  const celebrating = finished ? !!game?.results.length : (game?.phase === "question" && game.results[game.at]?.correct);

  return (
    <>
      <Garland game={finished || game?.phase === "super" ? null : game} />
      {screen}
      {game && !finished && <Scores game={game} onStop={() => setStopped(true)} />}
      {game && celebrating && (
        <Confetti key={`${finished}-${game.at}`} count={finished ? 160 : 50} />
      )}
    </>
  );
}
