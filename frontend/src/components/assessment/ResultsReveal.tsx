'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Sparkles, Brain, Users, Wrench, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import Link from 'next/link';

interface TraitScore {
  trait: string;
  score: number;
  description: string;
}

interface CareerMatch {
  title: string;
  matchPercentage: number;
  description: string;
  traits: string[];
}

interface ResultsRevealProps {
  traits: TraitScore[];
  topCareers: CareerMatch[];
  onContinue: () => void;
}

export function ResultsReveal({ traits, topCareers, onContinue }: ResultsRevealProps) {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [showContinue, setShowContinue] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setCurrentPhase(1), 1000),
      setTimeout(() => setCurrentPhase(2), 3000),
      setTimeout(() => setCurrentPhase(3), 5000),
      setTimeout(() => setShowContinue(true), 7000),
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-primary-900 to-secondary-900 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        {/* Phase 0: Analyzing */}
        <AnimatePresence mode="wait">
          {currentPhase === 0 && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-20 h-20 mx-auto mb-6"
              >
                <Brain className="w-full h-full text-primary-400" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold text-white">
                Analyzing your journey...
              </h2>
            </motion.div>
          )}

          {/* Phase 1: Traits Reveal */}
          {currentPhase >= 1 && (
            <motion.div
              key="traits"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h2 className="text-3xl font-display font-bold text-white text-center mb-8">
                Your Core Traits
              </h2>
              <div className="grid gap-4">
                {traits.map((trait, index) => (
                  <motion.div
                    key={trait.trait}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="bg-white/10 backdrop-blur-md rounded-xl p-4"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold text-white">{trait.trait}</h3>
                      <span className="text-primary-400 font-bold">{trait.score}%</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden mb-2">
                      <motion.div
                        className="h-full bg-gradient-to-r from-primary-400 to-secondary-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${trait.score}%` }}
                        transition={{ duration: 1, delay: index * 0.2 + 0.3 }}
                      />
                    </div>
                    <p className="text-white/60 text-sm">{trait.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Phase 2: Career Matches */}
          {currentPhase >= 2 && (
            <motion.div
              key="careers"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h2 className="text-3xl font-display font-bold text-white text-center mb-8">
                Your Top Career Matches
              </h2>
              <div className="grid gap-6">
                {topCareers.map((career, index) => (
                  <motion.div
                    key={career.title}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.3 }}
                    className={cn(
                      'bg-white/10 backdrop-blur-md rounded-2xl p-6',
                      index === 0 && 'ring-2 ring-primary-400 bg-white/15'
                    )}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        {index === 0 && (
                          <span className="text-xs text-primary-400 font-semibold uppercase tracking-wider">
                            Best Match
                          </span>
                        )}
                        <h3 className="text-2xl font-bold text-white">{career.title}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-bold text-primary-400">
                          {career.matchPercentage}%
                        </span>
                        <p className="text-white/60 text-sm">match</p>
                      </div>
                    </div>
                    <p className="text-white/70 mb-4">{career.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {career.traits.map((trait) => (
                        <span
                          key={trait}
                          className="px-3 py-1 bg-white/10 rounded-full text-sm text-white/80"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Phase 3: Continue CTA */}
          {showContinue && (
            <motion.div
              key="continue"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <p className="text-white/60 mb-4">
                This is just the beginning. Connect your accounts for deeper insights.
              </p>
              <Button
                onClick={onContinue}
                size="lg"
                className="bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600"
              >
                Continue to Dashboard <ArrowRight className="w-5 h-5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
