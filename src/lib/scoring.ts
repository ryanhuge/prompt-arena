import type { Difficulty } from '@/types/index.ts';

const BASE_SCORES: Record<Difficulty, number> = {
  easy: 100,
  medium: 200,
  hard: 400,
  hell: 1000,
};

const PERFECT_MULTIPLIER = 2.5;

export function calculateScore(difficulty: Difficulty, attempts: number): number {
  const base = BASE_SCORES[difficulty];
  if (attempts === 1) return Math.floor(base * PERFECT_MULTIPLIER);
  return Math.floor(base / attempts);
}

export function getDifficultyLabel(difficulty: Difficulty): string {
  const labels: Record<Difficulty, string> = {
    easy: '入門',
    medium: '進階',
    hard: '困難',
    hell: '地獄',
  };
  return labels[difficulty];
}

export function getDifficultyColor(difficulty: Difficulty): string {
  const colors: Record<Difficulty, string> = {
    easy: 'text-green-500',
    medium: 'text-blue-500',
    hard: 'text-orange-500',
    hell: 'text-red-500',
  };
  return colors[difficulty];
}
