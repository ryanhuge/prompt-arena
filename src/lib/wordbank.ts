import wordsData from '@/data/words.json';
import type { WordEntry, Difficulty, GameSession } from '@/types/index.ts';

const allWords: WordEntry[] = wordsData.words as WordEntry[];

// 每局各難度抽取數量
const PICKS_PER_DIFFICULTY: Record<Difficulty, number> = {
  easy: 3,
  medium: 4,
  hard: 5,
  hell: 4,
};

// Fisher-Yates 洗牌
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 產生一局遊戲：從各難度池隨機抽取，按 easy → medium → hard → hell 排列
 */
export function generateSession(): GameSession {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'hell'];
  const picked: WordEntry[] = [];

  for (const diff of difficulties) {
    const pool = allWords.filter((w) => w.difficulty === diff);
    const shuffled = shuffle(pool);
    picked.push(...shuffled.slice(0, PICKS_PER_DIFFICULTY[diff]));
  }

  return {
    words: picked,
    totalLevels: picked.length,
  };
}

// session 存取
const SESSION_KEY = 'promptarena_session';

export function saveSession(session: GameSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession(): GameSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getWordForLevel(session: GameSession, level: number): WordEntry | null {
  return session.words[level - 1] || null;
}

export function containsForbiddenWord(
  description: string,
  targetWord: string,
  forbiddenWords: string[],
): string | null {
  if (description.includes(targetWord)) return targetWord;
  for (const fw of forbiddenWords) {
    if (description.includes(fw)) return fw;
  }
  return null;
}

export function checkGuessCorrect(guess: string, targetWord: string): boolean {
  const g = guess.trim().replace(/\s/g, '');
  const t = targetWord.trim().replace(/\s/g, '');
  if (g === t) return true;
  if (g.includes(t) || t.includes(g)) return true;
  return false;
}
