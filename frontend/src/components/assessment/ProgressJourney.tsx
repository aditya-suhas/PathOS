'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Sparkles, Brain, Users, Wrench } from 'lucide-react';

export type WorldType = 'creative' | 'analytical' | 'interpersonal' | 'practical';

interface WorldProgress {
  world: WorldType;
  visited: number;
  total: number;
}

interface ProgressJourneyProps {
  currentWorld: WorldType;
  worldProgress: WorldProgress[];
  currentStep: number;
  totalSteps: number;
}

const worldConfig: Record<WorldType, { icon: React.ReactNode; color: string; label: string }> = {
  creative: {
    icon: <Sparkles className="w-5 h-5" />,
    color: 'from-purple-500 to-pink-500',
    label: 'Creative',
  },
  analytical: {
    icon: <Brain className="w-5 h-5" />,
    color: 'from-blue-500 to-cyan-500',
    label: 'Analytical',
  },
  interpersonal: {
    icon: <Users className="w-5 h-5" />,
    color: 'from-green-500 to-emerald-500',
    label: 'Interpersonal',
  },
  practical: {
    icon: <Wrench className="w-5 h-5" />,
    color: 'from-orange-500 to-amber-500',
    label: 'Practical',
  },
};

export function ProgressJourney({
  currentWorld,
  worldProgress,
  currentStep,
  totalSteps,
}: ProgressJourneyProps) {
  const overallProgress = (currentStep / totalSteps) * 100;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 py-3">
        {/* Overall Progress Bar */}
        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden mb-3">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-400 to-secondary-400"
            initial={{ width: 0 }}
            animate={{ width: `${overallProgress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* World Progress Indicators */}
        <div className="flex justify-between items-center">
          {worldProgress.map(({ world, visited, total }) => {
            const config = worldConfig[world];
            const isActive = world === currentWorld;
            const progress = total > 0 ? (visited / total) * 100 : 0;

            return (
              <div
                key={world}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300',
                  isActive ? 'bg-white/20 scale-110' : 'opacity-60'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-white',
                    `bg-gradient-to-br ${config.color}`
                  )}
                >
                  {config.icon}
                </div>
                <div className="hidden sm:block">
                  <p className="text-white text-xs font-medium">{config.label}</p>
                  <div className="w-16 h-1 bg-white/20 rounded-full overflow-hidden mt-1">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${config.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
