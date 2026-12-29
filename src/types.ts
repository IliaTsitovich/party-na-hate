export interface Question {
  text: string;
  correct: string;
  wrong: [string, string, string];
  /** Имя файла из src/assets/images */
  image?: string;
  /** Два-три эмодзи вместо картинки */
  emoji?: string;
}

export interface Player {
  name: string;
  topic: string;
  questions: Question[];
}

export interface Quiz {
  title: string;
  /** Секунд на ответ, 0 = без таймера */
  timer: number;
  /** Первый вопрос стоит points, второй 2 × points и так далее */
  points: number;
  drinks: string[];
  tasks: string[];
  players: Player[];
}
