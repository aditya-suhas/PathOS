'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  TrendingUp,
  Lightbulb,
  Brain,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { DataImpact } from '@/hooks/useDataImpact';
import { cn } from '@/lib/utils';

interface DataImpactModalProps {
  isOpen: boolean;
  onClose: () => void;
  impact: DataImpact | null;
}

// Confetti particle component
const Confetti = ({ delay }: { delay: number }) => {
  const colors = ['#0ea5e9', '#d946ef', '#10b981', '#f59e0b', '#ef4444'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const randomX = Math.random() * 100;
  const randomRotation = Math.random() * 360;

  return (
    <motion.div
      className="absolute w-2 h-2 rounded-sm"
      style={{
        backgroundColor: randomColor,
        left: `${randomX}%`,
        top: -10,
      }}
      initial={{ opacity: 1, y: 0, rotate: 0 }}
      animate={{
        opacity: [1, 1, 0],
        y: [0, 300, 400],
        rotate: randomRotation + 720,
        x: [0, (Math.random() - 0.5) * 100],
      }}
      transition={{
        duration: 2.5,
        delay,
        ease: 'easeOut',
      }}
    />
  );
};

// Service icon mapping
const getServiceIcon = (service: string) => {
  const icons: Record<string, string> = {
    youtube: '📺',
    spotify: '🎵',
    notion: '📝',
    gmail: '📧',
    chatgpt: '🤖',
  };
  return icons[service.toLowerCase()] || '🔗';
};

// Career change indicator
const CareerImpactCard = ({
  career,
  changePercent,
  reason,
  index,
}: {
  career: string;
  changePercent: number;
  reason: string;
  index: number;
}) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: 0.5 + index * 0.1 }}
    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl"
  >
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
      <TrendingUp className="w-5 h-5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <p className="font-medium text-gray-900 dark:text-white truncate">{career}</p>
        <Badge variant="success" size="sm">+{changePercent}%</Badge>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{reason}</p>
    </div>
  </motion.div>
);

export function DataImpactModal({ isOpen, onClose, impact }: DataImpactModalProps) {
  const [confettiPieces, setConfettiPieces] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Generate confetti pieces
      setConfettiPieces(Array.from({ length: 50 }, (_, i) => i));
    } else {
      setConfettiPieces([]);
    }
  }, [isOpen]);

  if (!impact) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="w-full max-w-lg pointer-events-auto relative overflow-hidden"
            >
              {/* Confetti */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {confettiPieces.map((i) => (
                  <Confetti key={i} delay={i * 0.03} />
                ))}
              </div>

              <Card className="relative bg-white dark:bg-gray-800 shadow-2xl border-0">
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 p-6 relative overflow-hidden">
                  {/* Animated sparkles */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                    className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full"
                  />

                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>

                  <div className="relative">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.2 }}
                      className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4"
                    >
                      <span className="text-4xl">{getServiceIcon(impact.service)}</span>
                    </motion.div>

                    <motion.h2
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-2xl font-bold text-white mb-2"
                    >
                      {impact.service} Connected!
                    </motion.h2>

                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-white/90"
                    >
                      {impact.summary}
                    </motion.p>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* What we learned section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Brain className="w-5 h-5 text-primary-500" />
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        What we learned about you
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {impact.newInterests.map((interest, index) => (
                        <motion.div
                          key={interest}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + index * 0.05 }}
                        >
                          <Badge variant="secondary" className="text-sm">
                            <Sparkles className="w-3 h-3 mr-1" />
                            {interest}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Career impacts section */}
                  {impact.careerImpacts.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-5 h-5 text-accent-500" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          Career matches boosted
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {impact.careerImpacts.slice(0, 3).map((careerImpact, index) => (
                          <CareerImpactCard
                            key={careerImpact.career}
                            {...careerImpact}
                            index={index}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Roadmap suggestions */}
                  {impact.roadmapSuggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Lightbulb className="w-5 h-5 text-amber-500" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          Added to your roadmap
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {impact.roadmapSuggestions.map((suggestion, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 + index * 0.1 }}
                            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                          >
                            <Zap className="w-4 h-4 text-amber-500 flex-shrink-0" />
                            <span>{suggestion}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Stats */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex items-center justify-center gap-8 pt-4 border-t border-gray-200 dark:border-gray-700"
                  >
                    <div className="text-center">
                      <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                        {impact.totalNewTopics}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        New topics
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-accent-600 dark:text-accent-400">
                        {impact.careerImpacts.length}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Careers boosted
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-secondary-600 dark:text-secondary-400">
                        {impact.roadmapSuggestions.length}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        New goals
                      </p>
                    </div>
                  </motion.div>

                  {/* CTA Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                  >
                    <Button
                      onClick={onClose}
                      className="w-full"
                      size="lg"
                    >
                      Continue Exploring
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export default DataImpactModal;
