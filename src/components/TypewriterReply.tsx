import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface TypewriterReplyProps {
  guess: string;
  reasoning: string;
  isCorrect: boolean;
  typingSpeed: number;
  onComplete?: () => void;
}

export default function TypewriterReply({
  guess,
  reasoning,
  isCorrect,
  typingSpeed,
  onComplete,
}: TypewriterReplyProps) {
  const [displayedGuess, setDisplayedGuess] = useState('');
  const [displayedReasoning, setDisplayedReasoning] = useState('');
  const [phase, setPhase] = useState<'guess' | 'reasoning' | 'done'>('guess');

  useEffect(() => {
    setDisplayedGuess('');
    setDisplayedReasoning('');
    setPhase('guess');
  }, [guess, reasoning]);

  useEffect(() => {
    if (phase !== 'guess') return;
    if (displayedGuess.length < guess.length) {
      const timer = setTimeout(() => {
        setDisplayedGuess(guess.slice(0, displayedGuess.length + 1));
      }, typingSpeed);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setPhase('reasoning'), 300);
      return () => clearTimeout(timer);
    }
  }, [phase, displayedGuess, guess, typingSpeed]);

  useEffect(() => {
    if (phase !== 'reasoning') return;
    if (displayedReasoning.length < reasoning.length) {
      const timer = setTimeout(() => {
        setDisplayedReasoning(reasoning.slice(0, displayedReasoning.length + 1));
      }, typingSpeed * 0.6);
      return () => clearTimeout(timer);
    } else {
      setPhase('done');
      onComplete?.();
    }
  }, [phase, displayedReasoning, reasoning, typingSpeed, onComplete]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl mx-auto">
      <div className="mb-2">
        <span className="text-xs text-neutral-500 mr-2">AI 猜測：</span>
        <span
          className={`text-2xl font-bold ${
            phase !== 'guess' && isCorrect
              ? 'text-green-400'
              : phase !== 'guess' && !isCorrect
                ? 'text-red-400'
                : 'text-neutral-100'
          }`}
        >
          {displayedGuess}
          {phase === 'guess' && <span className="animate-pulse text-neutral-400">|</span>}
        </span>
      </div>

      {(phase === 'reasoning' || phase === 'done') && (
        <p className="text-sm text-neutral-400 leading-relaxed">
          {displayedReasoning}
          {phase === 'reasoning' && <span className="animate-pulse text-neutral-500">|</span>}
        </p>
      )}
    </motion.div>
  );
}
