'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui';

interface Puzzle {
  id: string;
  sequence: (number | string)[];
  answer: number | string;
  options: (number | string)[];
  type: 'number' | 'pattern' | 'logic';
}

interface BehavioralSignal {
  timestamp: number;
  action: 'select' | 'change' | 'submit';
  puzzleId: string;
  selectedAnswer?: number | string;
  isCorrect?: boolean;
  timeToAnswer?: number;
}

interface LogicPuzzleProps {
  onComplete: (result: {
    answers: Record<string, number | string>;
    correctCount: number;
    timeSpent: number;
  }, signals: BehavioralSignal[]) => void;
}

const puzzles: Puzzle[] = [
  {
    id: '1',
    sequence: [2, 4, 8, 16, '?'],
    answer: 32,
    options: [24, 28, 32, 36],
    type: 'number',
  },
  {
    id: '2',
    sequence: [1, 1, 2, 3, 5, 8, '?'],
    answer: 13,
    options: [10, 11, 12, 13],
    type: 'number',
  },
  {
    id: '3',
    sequence: ['A', 'C', 'E', 'G', '?'],
    answer: 'I',
    options: ['H', 'I', 'J', 'K'],
    type: 'pattern',
  },
  {
    id: '4',
    sequence: [3, 6, 11, 18, 27, '?'],
    answer: 38,
    options: [36, 37, 38, 39],
    type: 'number',
  },
];

export function LogicPuzzle({ onComplete }: LogicPuzzleProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [puzzleStartTime, setPuzzleStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(120);
  const [showFeedback, setShowFeedback] = useState<boolean | null>(null);

  const currentPuzzle = puzzles[currentIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const recordSignal = useCallback((signal: Omit<BehavioralSignal, 'timestamp'>) => {
    setSignals((prev) => [...prev, { ...signal, timestamp: Date.now() }]);
  }, []);

  const handleSelect = (answer: number | string) => {
    const isCorrect = answer === currentPuzzle.answer;
    const timeToAnswer = Date.now() - puzzleStartTime;

    recordSignal({
      action: 'select',
      puzzleId: currentPuzzle.id,
      selectedAnswer: answer,
      isCorrect,
      timeToAnswer,
    });

    setAnswers((prev) => ({ ...prev, [currentPuzzle.id]: answer }));
    setShowFeedback(isCorrect);

    setTimeout(() => {
      setShowFeedback(null);
      if (currentIndex < puzzles.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setPuzzleStartTime(Date.now());
      } else {
        handleComplete();
      }
    }, 1000);
  };

  const handleComplete = () => {
    const correctCount = Object.entries(answers).filter(
      ([id, answer]) => puzzles.find((p) => p.id === id)?.answer === answer
    ).length;

    onComplete({
      answers,
      correctCount,
      timeSpent: Date.now() - startTime,
    }, signals);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Logic Puzzle</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Question {currentIndex + 1} of {puzzles.length}
          </p>
        </div>
        <div
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-full font-medium',
            timeLeft <= 30 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
          )}
        >
          <Clock className="w-4 h-4" />
          {timeLeft}s
        </div>
      </div>

      <motion.div
        key={currentPuzzle.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Find the pattern and complete the sequence:</p>
          <div className="flex justify-center items-center gap-4 text-3xl font-mono">
            {currentPuzzle.sequence.map((item, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  'w-14 h-14 flex items-center justify-center rounded-lg',
                  item === '?'
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-bold'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                )}
              >
                {item}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {currentPuzzle.options.map((option, index) => (
            <motion.button
              key={option}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              onClick={() => handleSelect(option)}
              disabled={showFeedback !== null}
              className={cn(
                'p-4 text-xl font-semibold rounded-xl border-2 transition-all duration-200',
                showFeedback !== null && option === currentPuzzle.answer
                  ? 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300'
                  : showFeedback === false && answers[currentPuzzle.id] === option
                  ? 'bg-red-100 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-300'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/30 text-gray-900 dark:text-white'
              )}
            >
              {option}
            </motion.button>
          ))}
        </div>

        {showFeedback !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              'mt-6 p-4 rounded-lg flex items-center justify-center gap-2',
              showFeedback ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            )}
          >
            {showFeedback ? (
              <>
                <CheckCircle className="w-5 h-5" /> Correct!
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5" /> Not quite. The answer was {currentPuzzle.answer}
              </>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Progress indicators */}
      <div className="flex justify-center gap-2 mt-6">
        {puzzles.map((puzzle, index) => (
          <div
            key={puzzle.id}
            className={cn(
              'w-3 h-3 rounded-full transition-colors',
              index < currentIndex
                ? answers[puzzle.id] === puzzle.answer
                  ? 'bg-green-500'
                  : 'bg-red-500'
                : index === currentIndex
                ? 'bg-primary-500'
                : 'bg-gray-300 dark:bg-gray-600'
            )}
          />
        ))}
      </div>
    </div>
  );
}
