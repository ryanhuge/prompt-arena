import { motion, AnimatePresence } from 'framer-motion';

interface ScoreHUDProps {
  totalScore: number;
  lastScoreGain: number | null;
  consecutivePerfects: number;
}

export default function ScoreHUD({ totalScore, lastScoreGain, consecutivePerfects }: ScoreHUDProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xs text-neutral-500">SCORE</span>
        <motion.span
          key={totalScore}
          className="text-lg font-bold text-neutral-100 tabular-nums"
          initial={{ scale: 1.3, color: '#fbbf24' }}
          animate={{ scale: 1, color: '#f5f5f5' }}
          transition={{ duration: 0.4 }}
        >
          {totalScore.toLocaleString()}
        </motion.span>
      </div>

      <AnimatePresence>
        {lastScoreGain !== null && lastScoreGain > 0 && (
          <motion.span
            key={`gain-${lastScoreGain}-${Date.now()}`}
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="text-sm font-bold text-yellow-400"
          >
            +{lastScoreGain}
          </motion.span>
        )}
      </AnimatePresence>

      {consecutivePerfects > 1 && (
        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
          {consecutivePerfects}x Perfect
        </span>
      )}
    </div>
  );
}
