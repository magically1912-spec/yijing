import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface HexagramDisplayProps {
  binary: string; // e.g., "111111"
  changingLines?: number[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function HexagramDisplay({ binary, changingLines = [], size = 'md', className }: HexagramDisplayProps) {
  const lines = binary.split('').reverse(); // I Ching lines are read from bottom to top

  const sizeClasses = {
    sm: 'w-16 gap-1',
    md: 'w-32 gap-2',
    lg: 'w-48 gap-3'
  };

  const lineHeights = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  return (
    <div className={cn("flex flex-col-reverse items-center", sizeClasses[size], className)}>
      {lines.map((line, idx) => {
        const isChanging = changingLines.includes(idx + 1);
        const isYang = line === '1';

        return (
          <motion.div
            key={idx}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={cn(
              "w-full flex justify-between",
              lineHeights[size]
            )}
          >
            {isYang ? (
              <div className={cn(
                "w-full h-full bg-stone-800 dark:bg-paper-100 rounded-sm",
                isChanging && "bg-gold-500 dark:bg-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
              )} />
            ) : (
              <>
                <div className={cn(
                  "w-[45%] h-full bg-stone-800 dark:bg-paper-100 rounded-sm",
                  isChanging && "bg-gold-500 dark:bg-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                )} />
                <div className={cn(
                  "w-[45%] h-full bg-stone-800 dark:bg-paper-100 rounded-sm",
                  isChanging && "bg-gold-500 dark:bg-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                )} />
              </>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
