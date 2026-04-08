import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface CoinTossProps {
  onComplete: (lines: number[]) => void;
}

export function CoinToss({ onComplete }: CoinTossProps) {
  const [lines, setLines] = useState<number[]>([]);
  const [isTossing, setIsTossing] = useState(false);

  const toss = () => {
    if (lines.length >= 6 || isTossing) return;

    setIsTossing(true);
    setTimeout(() => {
      // 3 coins: Heads = 3, Tails = 2
      // Possible sums: 6 (3T), 7 (2T 1H), 8 (1T 2H), 9 (3H)
      // 6: Old Yin (Changing)
      // 7: Young Yang
      // 8: Young Yin
      // 9: Old Yang (Changing)
      const c1 = Math.random() > 0.5 ? 3 : 2;
      const c2 = Math.random() > 0.5 ? 3 : 2;
      const c3 = Math.random() > 0.5 ? 3 : 2;
      const sum = c1 + c2 + c3;

      const newLines = [...lines, sum];
      setLines(newLines);
      setIsTossing(false);

      if (newLines.length === 6) {
        onComplete(newLines);
      }
    }, 600);
  };

  const getLineType = (sum: number) => {
    if (sum === 6) return "老阴 (变爻)";
    if (sum === 7) return "少阳";
    if (sum === 8) return "少阴";
    if (sum === 9) return "老阳 (变爻)";
    return "";
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-col-reverse gap-3 w-48">
        {Array.from({ length: 6 }).map((_, idx) => {
          const sum = lines[idx];
          return (
            <div key={idx} className="h-6 border-b border-gold-500/20 flex items-center justify-center">
              {sum ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs font-mono text-gold-600"
                >
                  {getLineType(sum)}
                </motion.div>
              ) : (
                <div className="text-xs text-stone-400 italic">
                  {idx === lines.length ? "下一爻..." : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={toss}
        disabled={lines.length >= 6 || isTossing}
        className={cn(
          "btn-gold w-full max-w-xs flex items-center justify-center gap-2",
          (lines.length >= 6 || isTossing) && "opacity-50 cursor-not-allowed"
        )}
      >
        {isTossing ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
          />
        ) : (
          "掷硬币"
        )}
      </button>

      <p className="text-sm text-stone-500 italic">
        {lines.length < 6 ? `还需掷 ${6 - lines.length} 次` : "起卦完成"}
      </p>
    </div>
  );
}
