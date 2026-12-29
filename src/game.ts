import { quiz } from "./quiz";

const STORAGE_KEY = "ny-quiz";

export interface Step {
  player: number;
  question: number;
  /** Порядок ответов на экране: 0 = верный, 1–3 = неверные */
  order: number[];
}

export interface Result {
  player: number;
  /** Выбранный ответ, null = время вышло */
  choice: number | null;
  correct: boolean;
  points: number;
  penalty: { drink: string; task: string } | null;
}

export interface Game {
  players: number[];
  steps: Step[];
  at: number;
  results: Result[];
  phase: "turn" | "question" | "final";
}

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const worth = (question: number) => quiz.points * (question + 1);

export const score = (game: Game, player: number) =>
  game.results.reduce((sum, r) => sum + (r.player === player ? r.points : 0), 0);

/** Ходим по кругу: сначала первый вопрос каждому, потом второй и так далее */
export function newGame(players: number[]): Game {
  const rounds = Math.max(...players.map((p) => quiz.players[p].questions.length));
  const steps: Step[] = [];
  for (let question = 0; question < rounds; question++)
    for (const player of players)
      if (quiz.players[player].questions[question])
        steps.push({ player, question, order: shuffle([0, 1, 2, 3]) });
  return { players, steps, at: 0, results: [], phase: "turn" };
}

/** Задания не повторяются, пока не прозвучат все */
function nextTask(results: Result[]): string {
  const times = (task: string) => results.filter((r) => r.penalty?.task === task).length;
  const least = Math.min(...quiz.tasks.map(times));
  return pick(quiz.tasks.filter((t) => times(t) === least));
}

export function answer(game: Game, choice: number | null): Game {
  if (game.phase !== "question" || game.results[game.at]) return game;
  const { player, question } = game.steps[game.at];
  const correct = choice === 0;
  const result: Result = {
    player,
    choice,
    correct,
    points: correct ? worth(question) : 0,
    penalty: correct ? null : { drink: pick(quiz.drinks), task: nextTask(game.results) },
  };
  return { ...game, results: [...game.results, result] };
}

export function next(game: Game): Game {
  return game.at === game.steps.length - 1
    ? { ...game, phase: "final" }
    : { ...game, at: game.at + 1, phase: "turn" };
}

// Сохраняем ход игры, чтобы случайное обновление страницы ничего не сбросило.
// Если состав или число вопросов изменились, старая игра не подходит.
const signature = JSON.stringify(quiz.players.map((p) => [p.name, p.questions.length]));

export function saveGame(game: Game | null) {
  try {
    if (game) localStorage.setItem(STORAGE_KEY, JSON.stringify({ signature, game }));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // без хранилища игра работает, просто не переживёт обновление страницы
  }
}

export function loadGame(): Game | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return saved?.signature === signature ? saved.game : null;
  } catch {
    return null;
  }
}
