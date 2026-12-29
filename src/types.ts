export interface Question {
  text: string;
  correct: string;
  wrong: [string, string, string];
  /** Имя файла из src/assets/images */
  image?: string;
  /** Два-три эмодзи вместо картинки */
  emoji?: string;
}

/** Задание с картинкой: выпадает вместо обычного */
export interface Meme {
  /** Имя файла из src/assets/memes */
  image: string;
  text: string;
  /** Если указать, в игре появится кнопка «Показать ответ». Без него судит компания. */
  answer?: string;
}

export interface Player {
  name: string;
  questions: Question[];
  /** Вопросы из темы этого игрока для супер-игры, отвечают на них другие */
  superQuestions: Question[];
}

export interface Quiz {
  title: string;
  /** Секунд на ответ, 0 = без таймера */
  timer: number;
  /** Первый вопрос стоит points, второй 2 × points и так далее */
  points: number;
  /** Дороже этого вопросы основной части не бывают */
  maxPoints: number;
  /** Очки за каждый вопрос супер-игры */
  superPoints: number;
  drinks: string[];
  tasks: string[];
  memes: Meme[];
  players: Player[];
}
