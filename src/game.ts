import { quiz } from "./quiz";

const STORAGE_KEY = "ny-quiz-3";
const MEMES_KEY = "ny-quiz-memes";

export interface Step {
  player: number;
  /** Чья тема: в супер-игре это другой игрок */
  source: number;
  /** Номер вопроса в списке темы */
  question: number;
  /** Который это вопрос по счёту для игрока, с нуля */
  round: number;
  isSuper: boolean;
  /** Порядок ответов на экране: 0 = верный, 1–3 = неверные */
  order: number[];
}

export interface Result {
  player: number;
  /** Выбранный ответ, null = время вышло */
  choice: number | null;
  correct: boolean;
  points: number;
  penalty: { drink: string; task: string; meme?: number } | null;
}

export interface Game {
  players: number[];
  steps: Step[];
  at: number;
  results: Result[];
  phase: "turn" | "question" | "super" | "final";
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

export const worth = (step: Step) => (step.isSuper ? quiz.superPoints : Math.min(quiz.points * (step.round + 1), quiz.maxPoints));

const pool = (step: Pick<Step, "source" | "isSuper">) =>
  step.isSuper ? quiz.players[step.source].superQuestions : quiz.players[step.source].questions;

export const questionOf = (step: Step) => pool(step)[step.question];

/** Сколько всего вопросов у игрока в этой части игры */
export const questionCount = (game: Game, step: Step) =>
  game.steps.filter((s) => s.player === step.player && s.isSuper === step.isSuper).length;

export const score = (game: Game, player: number) =>
  game.results.reduce((sum, r) => sum + (r.player === player ? r.points : 0), 0);

/** Верные ответы и ошибки одного игрока */
export function tally(game: Game, player: number) {
  const own = game.results.filter((r) => r.player === player);
  const correct = own.filter((r) => r.correct).length;
  return { correct, wrong: own.length - correct };
}

/** Открытка, если именно этот верный ответ её заработал */
export function earnedGift(game: Game) {
  const { player } = game.steps[game.at];
  const gift = quiz.players[player].gift;
  return game.results[game.at]?.correct && tally(game, player).correct === gift?.after ? gift : undefined;
}

/** Раздаёт чужие темы: никому не достаётся своя, и по возможности темы не повторяются */
function superSteps(players: number[]): Step[] {
  const everyone = quiz.players.map((_, i) => i);
  const rounds = Math.min(...quiz.players.map((p) => p.superQuestions.length));
  const seen = new Map(players.map((p) => [p, [p]]));
  const steps: Step[] = [];
  for (let question = 0; question < rounds; question++) {
    let sources = shuffle(everyone);
    while (players.some((p, i) => seen.get(p)!.includes(sources[i]))) sources = shuffle(everyone);
    players.forEach((player, i) => {
      seen.get(player)!.push(sources[i]);
      steps.push({ player, source: sources[i], question, round: question, isSuper: true, order: shuffle([0, 1, 2, 3]) });
    });
  }
  return steps;
}

/** Самое большое число вопросов, которое есть у каждого */
export const maxQuestions = Math.min(...quiz.players.map((p) => p.questions.length));

/** Случайные count вопросов из total, порядок от лёгких к сложным сохраняется */
const choose = (total: number, count: number) =>
  shuffle(Array.from({ length: total }, (_, i) => i))
    .slice(0, count)
    .sort((a, b) => a - b);

/** Ходим по кругу: сначала первый вопрос каждому, потом второй и так далее. В конце супер-игра. */
export function newGame(players: number[], count: number): Game {
  const chosen = new Map(players.map((p) => [p, choose(quiz.players[p].questions.length, count)]));
  const steps: Step[] = [];
  for (let round = 0; round < count; round++)
    for (const player of players)
      steps.push({
        player,
        source: player,
        question: chosen.get(player)![round],
        round,
        isSuper: false,
        order: shuffle([0, 1, 2, 3]),
      });
  return { players, steps: [...steps, ...superSteps(players)], at: 0, results: [], phase: "turn" };
}

const MEME_EVERY = 3;
const personalTasks = new Set(quiz.players.flatMap((p) => p.tasks ?? []));

/** Сколько раз каждый мем уже показывали в этом браузере, во всех играх */
function memeCounts(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MEMES_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/** Случайный мем: в этой игре не повторяется, а виденные в прошлых играх ждут, пока покажут остальные */
function pickMeme(results: Result[]): number | undefined {
  const counts = memeCounts();
  const times = (i: number) => counts[quiz.memes[i].image] ?? 0;
  const left = quiz.memes.map((_, i) => i).filter((i) => !results.some((r) => r.penalty?.meme === i));
  if (!left.length) return undefined;
  const least = Math.min(...left.map(times));
  const meme = pick(left.filter((i) => times(i) === least));
  try {
    localStorage.setItem(MEMES_KEY, JSON.stringify({ ...counts, [quiz.memes[meme].image]: times(meme) + 1 }));
  } catch {
    // без хранилища мемы просто случайные
  }
  return meme;
}

/** У каждого игрока свой счёт: в каждой тройке его штрафов один мем, на случайном месте */
function nextMeme(player: number, results: Result[]): number | undefined {
  const penalties = results
    .filter((r) => r.player === player)
    .flatMap((r) => r.penalty ?? [])
    .filter((p) => !personalTasks.has(p.task));
  const place = penalties.length % MEME_EVERY;
  const block = place ? penalties.slice(-place) : [];
  if (block.some((p) => p.meme !== undefined)) return undefined;
  return Math.random() < 1 / (MEME_EVERY - place) ? pickMeme(results) : undefined;
}

/** Обновили страницу на открытом меме: вместо него выпадает другой */
function swapMeme(game: Game): Game {
  const result = game.results[game.at];
  if (game.phase !== "question" || result?.penalty?.meme === undefined) return game;
  const meme = pickMeme(game.results);
  if (meme === undefined) return game;
  const swapped = { ...result, penalty: { ...result.penalty, task: quiz.memes[meme].text, meme } };
  return { ...game, results: [...game.results.slice(0, -1), swapped] };
}

function nextPenalty(player: number, results: Result[]) {
  const drink = pick(quiz.drinks);
  const personal = quiz.players[player].tasks?.find((task) => !results.some((r) => r.penalty?.task === task));
  if (personal) return { drink, task: personal };
  const meme = nextMeme(player, results);
  return meme === undefined ? { drink, task: nextTask(results) } : { drink, task: quiz.memes[meme].text, meme };
}

/** Задания не повторяются, пока не прозвучат все */
function nextTask(results: Result[]): string {
  const times = (task: string) => results.filter((r) => r.penalty?.task === task).length;
  const least = Math.min(...quiz.tasks.map(times));
  return pick(quiz.tasks.filter((t) => times(t) === least));
}

export function answer(game: Game, choice: number | null): Game {
  if (game.phase !== "question" || game.results[game.at]) return game;
  const step = game.steps[game.at];
  const { player } = step;
  const correct = choice === 0;
  const result: Result = {
    player,
    choice,
    correct,
    points: correct ? worth(step) : 0,
    penalty: correct ? null : nextPenalty(player, game.results),
  };
  return { ...game, results: [...game.results, result] };
}

export function next(game: Game): Game {
  if (game.at === game.steps.length - 1) return { ...game, phase: "final" };
  const at = game.at + 1;
  const superStarts = game.steps[at].isSuper && !game.steps[game.at].isSuper;
  return { ...game, at, phase: superStarts ? "super" : "turn" };
}

// Сохраняем ход игры, чтобы случайное обновление страницы не сбросило счёт. Меняется только открытый мем.
// Если состав или число вопросов изменились, старая игра не подходит.
const signature = JSON.stringify(quiz.players.map((p) => [p.name, p.questions.length, p.superQuestions.length]));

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
    return saved?.signature === signature ? swapMeme(saved.game) : null;
  } catch {
    return null;
  }
}
