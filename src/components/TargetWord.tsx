import { motion } from 'framer-motion';
import type { Difficulty } from '@/types/index.ts';
import { getDifficultyLabel, getDifficultyColor } from '@/lib/scoring.ts';

interface TargetWordProps {
  word: string;
  level: number;
  totalLevels: number;
  difficulty: Difficulty;
  forbiddenWords: string[];
  isRevealing: boolean;
}

export default function TargetWord({
  word,
  level,
  totalLevels,
  difficulty,
  forbiddenWords,
  isRevealing,
}: TargetWordProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 text-sm">
        <span className="text-neutral-400">第 {level}/{totalLevels} 關</span>
        <span className="text-neutral-600">·</span>
        <span className={getDifficultyColor(difficulty)}>{getDifficultyLabel(difficulty)}</span>
      </div>

      <motion.h1
        className="text-6xl md:text-8xl font-black tracking-tight text-neutral-100 select-none"
        animate={
          isRevealing
            ? { scale: [1, 1.1, 0], opacity: [1, 1, 0] }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {word}
      </motion.h1>

      {forbiddenWords.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
          <span className="text-xs text-neutral-500">禁用詞：</span>
          {forbiddenWords.map((fw, i) => (
            <span
              key={i}
              className="px-2 py-0.5 text-xs rounded-full bg-red-500/10 text-red-400 border border-red-500/20"
            >
              {fw}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
