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
  /** Открывается кнопкой «Показать правильный ответ» */
  answer: string;
}

/** Видео-открытка за верные ответы */
export interface Gift {
  /** После какого по счёту верного ответа она появляется */
  after: number;
  /** Код видео на YouTube */
  video: string;
  /** Горизонтальное видео. Без этого поля вертикальное, как Shorts */
  wide?: boolean;
  /** Надпись поверх видео */
  text: string;
}

export interface Player {
  name: string;
  questions: Question[];
  /** Вопросы из темы этого игрока для супер-игры, отвечают на них другие */
  superQuestions: Question[];
  /** Личные задания: достаются только этому игроку, с первой же ошибки, каждое один раз */
  tasks?: string[];
  gift?: Gift;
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
