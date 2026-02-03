import { motion } from 'framer-motion';
import { Flame, Award } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { useTheme } from '../context/ThemeContext';

export const StreakWidget = ({ streak }) => {
  const { theme } = useTheme();

  if (!streak) return null;

  return (
    <GlassCard className="p-6" data-testid="streak-widget">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3
              }}
            >
              <Flame className="w-8 h-8" style={{ color: theme.accent || '#f59e0b' }} />
            </motion.div>
            <div>
              <h3 className="text-4xl font-bold" style={{ color: theme.primary }}>
                {streak.current_streak}
              </h3>
              <p className="text-sm text-white/60">day streak</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 text-sm">
            <Award className="w-4 h-4 text-white/50" />
            <span className="text-white/70">
              Record: <span className="font-bold" style={{ color: theme.secondary }}>{streak.longest_streak}</span> days
            </span>
          </div>
        </div>

        <div className="text-right">
          {streak.today_done ? (
            <div className="bg-green-500/20 border border-green-500/30 px-3 py-1.5 rounded-full">
              <span className="text-green-400 text-xs font-semibold">✓ Today</span>
            </div>
          ) : (
            <div className="bg-orange-500/20 border border-orange-500/30 px-3 py-1.5 rounded-full">
              <span className="text-orange-400 text-xs font-semibold">! Keep it up</span>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};