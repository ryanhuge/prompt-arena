import { motion } from 'framer-motion';
import type { AICharacterName } from '@/types/index.ts';
import { AI_CHARACTERS } from '@/lib/characters.ts';

interface AIAvatarProps {
  character: AICharacterName;
  isThinking: boolean;
  isShaking: boolean;
}

function ShapeComponent({
  character,
  isThinking,
}: {
  character: AICharacterName;
  isThinking: boolean;
}) {
  const char = AI_CHARACTERS[character];
  const size = 64;

  const pulseAnimation = isThinking
    ? {
        scale: [0.95, 1.05, 0.95],
        transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' as const },
      }
    : { scale: 1 };

  const svgContent = (() => {
    switch (char.shape) {
      case 'circle':
        return <circle cx="32" cy="32" r="28" fill="none" stroke={char.colorHex} strokeWidth="3" />;
      case 'triangle':
        return <polygon points="32,6 58,54 6,54" fill="none" stroke={char.colorHex} strokeWidth="3" strokeLinejoin="round" />;
      case 'rectangle':
        return <rect x="8" y="14" width="48" height="36" rx="4" fill="none" stroke={char.colorHex} strokeWidth="3" />;
      case 'hexagon':
        return <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="none" stroke={char.colorHex} strokeWidth="3" strokeLinejoin="round" />;
    }
  })();

  return (
    <motion.div animate={pulseAnimation} className="flex items-center justify-center">
      <svg width={size} height={size} viewBox="0 0 64 64">
        {svgContent}
      </svg>
    </motion.div>
  );
}

export default function AIAvatar({ character, isThinking, isShaking }: AIAvatarProps) {
  const char = AI_CHARACTERS[character];
  return (
    <motion.div
      className="flex items-center gap-3"
      animate={isShaking ? { x: [-4, 4, -4, 4, 0], transition: { duration: 0.2 } } : { x: 0 }}
    >
      <ShapeComponent character={character} isThinking={isThinking} />
      <div className="flex flex-col">
        <span className="text-sm font-bold tracking-widest" style={{ color: char.colorHex }}>
          {char.name}
        </span>
        <span className="text-xs text-neutral-400">{char.personality}</span>
      </div>
    </motion.div>
  );
}
