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
  /** Код видео на YouTube или имя файла .mp4 из src/assets/videos */
  video: string;
  /** Ширина видео, делённая на высоту: 9 / 16, 16 / 9 */
  ratio: number;
  /** Проиграть один раз и замереть на последнем кадре, а не крутить по кругу. Только для своих .mp4 */
  once?: boolean;
  /** На какой высоте надпись: 0 верх видео, 100 низ */
  textTop?: number;
  /** Надпись поверх видео, можно без неё */
  text?: string;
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
