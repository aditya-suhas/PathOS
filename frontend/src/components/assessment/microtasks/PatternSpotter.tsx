'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, Eye } from 'lucide-react';

interface Pattern {
  id: string;
  grid: number[][];
  targetPattern: number[][];
  occurrences: { row: number; col: number }[];
}

interface BehavioralSignal {
  timestamp: number;
  action: 'click' | 'found' | 'miss' | 'complete';
  position?: { row: number; col: number };
  isCorrect?: boolean;
}

interface PatternSpotterProps {
  onComplete: (result: {
    foundCount: number;
    totalOccurrences: number;
    signals: BehavioralSignal[];
    accuracy: number;
    timeSpent: number;
  }) => void;
}

const pattern: Pattern = {
  id: '1',
  grid: [
    [1, 0, 1, 1, 0, 1, 0, 0],
    [0, 1, 0, 0, 1, 0, 1, 1],
    [1, 1, 0, 1, 1, 0, 0, 1],
    [0, 0, 1, 0, 0, 1, 1, 0],
    [1, 1, 0, 1, 1, 0, 1, 0],
    [0, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 1, 0, 0, 1, 1],
    [0, 1, 1, 0, 1, 1, 0, 0],
  ],
  targetPattern: [
    [1, 1],
    [0, 1],
  ],
  occurrences: [
    { row: 0, col: 2 },
    { row: 2, col: 3 },
    { row: 4, col: 2 },
    { row: 5, col: 4 },
  ],
};

export function PatternSpotter({ onComplete }: PatternSpotterProps) {
  const [found, setFound] = useState<Set<string>>(new Set());
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(90);
  const [misses, setMisses] = useState(0);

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

  const checkPattern = (startRow: number, startCol: number): boolean => {
    return pattern.occurrences.some(
      (occ) => occ.row === startRow && occ.col === startCol
    );
  };

  const handleCellClick = (row: number, col: number) => {
    const key = `${row}-${col}`;

    if (found.has(key)) return;

    const isCorrect = checkPattern(row, col);

    recordSignal({
      action: 'click',
      position: { row, col },
      isCorrect,
    });

    if (isCorrect) {
      setFound((prev) => new Set(Array.from(prev).concat(key)));
      recordSignal({ action: 'found', position: { row, col } });

      if (found.size + 1 === pattern.occurrences.length) {
        handleComplete();
      }
    } else {
      setMisses((prev) => prev + 1);
      recordSignal({ action: 'miss', position: { row, col } });
    }
  };

  const handleComplete = () => {
    const totalClicks = found.size + misses;
    const accuracy = totalClicks > 0 ? (found.size / totalClicks) * 100 : 0;

    onComplete({
      foundCount: found.size,
      totalOccurrences: pattern.occurrences.length,
      signals,
      accuracy,
      timeSpent: Date.now() - startTime,
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Pattern Spotter</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Found {found.size} of {pattern.occurrences.length} patterns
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

      {/* Target Pattern */}
      <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/30 rounded-xl">
        <p className="text-sm text-primary-700 dark:text-primary-300 font-medium mb-2 flex items-center gap-2">
          <Eye className="w-4 h-4" /> Find this pattern in the grid below:
        </p>
        <div className="flex justify-center gap-1">
          {pattern.targetPattern.map((row, rowIndex) => (
            <div key={rowIndex} className="flex flex-col gap-1">
              {row.map((cell, colIndex) => (
                <div
                  key={colIndex}
                  className={cn(
                    'w-8 h-8 rounded',
                    cell === 1 ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-600'
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${pattern.grid[0].length}, 1fr)` }}>
          {pattern.grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const key = `${rowIndex}-${colIndex}`;
              const isFound = found.has(key);
              const isPartOfPattern = pattern.occurrences.some(
                (occ) =>
                  rowIndex >= occ.row &&
                  rowIndex < occ.row + pattern.targetPattern.length &&
                  colIndex >= occ.col &&
                  colIndex < occ.col + pattern.targetPattern[0].length
              );

              return (
                <motion.button
                  key={key}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    'aspect-square rounded transition-all duration-200',
                    cell === 1 ? 'bg-gray-700 dark:bg-gray-300' : 'bg-gray-200 dark:bg-gray-600',
                    isFound && isPartOfPattern && 'ring-2 ring-green-500 bg-green-500'
                  )}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 flex justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
        <span>Correct: {found.size}</span>
        <span>Misses: {misses}</span>
      </div>
    </div>
  );
}
