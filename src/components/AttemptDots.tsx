import { motion } from 'framer-motion';

interface AttemptDotsProps {
  current: number;
  max: number;
}

export default function AttemptDots({ current, max }: AttemptDotsProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-neutral-500 mr-1">嘗試</span>
      {Array.from({ length: max }).map((_, i) => (
        <motion.div
          key={i}
          className={`w-2.5 h-2.5 rounded-full ${
            i < current ? 'bg-neutral-300' : 'bg-neutral-700 border border-neutral-600'
          }`}
          initial={i === current - 1 ? { scale: 0 } : false}
          animate={i === current - 1 ? { scale: 1 } : {}}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        />
      ))}
      <span className="text-xs text-neutral-500 ml-1">
        {current}/{max}
      </span>
    </div>
  );
}
