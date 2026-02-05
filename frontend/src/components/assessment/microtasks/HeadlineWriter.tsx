'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, Lightbulb, Send } from 'lucide-react';
import { Button } from '@/components/ui';

interface Prompt {
  id: string;
  scenario: string;
  context: string;
  targetAudience: string;
}

interface BehavioralSignal {
  timestamp: number;
  action: 'keystroke' | 'pause' | 'delete' | 'submit';
  data?: any;
}

interface HeadlineWriterProps {
  onComplete: (result: {
    headlines: Record<string, string>;
    averageLength: number;
    timeSpent: number;
  }, signals: BehavioralSignal[]) => void;
}

const prompts: Prompt[] = [
  {
    id: '1',
    scenario: 'A new app that helps people learn languages through memes',
    context: 'Social media ad for Gen Z users',
    targetAudience: 'Young adults 18-25',
  },
  {
    id: '2',
    scenario: 'A subscription box for sustainable home products',
    context: 'Email newsletter subject line',
    targetAudience: 'Environmentally conscious millennials',
  },
  {
    id: '3',
    scenario: 'An AI tool that writes bedtime stories for kids',
    context: 'App store description headline',
    targetAudience: 'Busy parents',
  },
];

export function HeadlineWriter({ onComplete }: HeadlineWriterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [headlines, setHeadlines] = useState<Record<string, string>>({});
  const [currentHeadline, setCurrentHeadline] = useState('');
  const [signals, setSignals] = useState<BehavioralSignal[]>([]);
  const [startTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(90);
  const lastKeystrokeTime = useRef(Date.now());
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentPrompt = prompts[currentIndex];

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

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex]);

  const recordSignal = useCallback((signal: Omit<BehavioralSignal, 'timestamp'>) => {
    setSignals((prev) => [...prev, { ...signal, timestamp: Date.now() }]);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const timeSinceLastKeystroke = Date.now() - lastKeystrokeTime.current;

    // Detect pause (more than 2 seconds between keystrokes)
    if (timeSinceLastKeystroke > 2000 && currentHeadline.length > 0) {
      recordSignal({ action: 'pause', data: { duration: timeSinceLastKeystroke } });
    }

    // Detect deletion
    if (newValue.length < currentHeadline.length) {
      recordSignal({
        action: 'delete',
        data: {
          deletedChars: currentHeadline.length - newValue.length,
          position: newValue.length
        }
      });
    } else {
      recordSignal({ action: 'keystroke' });
    }

    lastKeystrokeTime.current = Date.now();
    setCurrentHeadline(newValue);
  };

  const handleSubmitHeadline = () => {
    if (!currentHeadline.trim()) return;

    recordSignal({
      action: 'submit',
      data: {
        promptId: currentPrompt.id,
        length: currentHeadline.length
      }
    });

    setHeadlines((prev) => ({ ...prev, [currentPrompt.id]: currentHeadline }));

    if (currentIndex < prompts.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setCurrentHeadline('');
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    const allHeadlines = { ...headlines };
    if (currentHeadline.trim()) {
      allHeadlines[currentPrompt.id] = currentHeadline;
    }

    const headlineValues = Object.values(allHeadlines);
    const averageLength = headlineValues.length > 0
      ? headlineValues.reduce((sum, h) => sum + h.length, 0) / headlineValues.length
      : 0;

    onComplete({
      headlines: allHeadlines,
      averageLength,
      timeSpent: Date.now() - startTime,
    }, signals);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Headline Writer</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Prompt {currentIndex + 1} of {prompts.length}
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
        key={currentPrompt.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8"
      >
        {/* Prompt */}
        <div className="mb-6">
          <div className="flex items-start gap-3 p-4 bg-primary-50 dark:bg-primary-900/30 rounded-xl mb-4">
            <Lightbulb className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{currentPrompt.scenario}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{currentPrompt.context}</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Target audience: <span className="font-medium text-gray-700 dark:text-gray-300">{currentPrompt.targetAudience}</span>
          </p>
        </div>

        {/* Input */}
        <div className="relative">
          <textarea
            ref={inputRef}
            value={currentHeadline}
            onChange={handleInputChange}
            placeholder="Write your headline..."
            maxLength={100}
            rows={3}
            className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:border-primary-500 focus:ring-0 outline-none resize-none text-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
          />
          <span className="absolute bottom-3 right-3 text-sm text-gray-400">
            {currentHeadline.length}/100
          </span>
        </div>

        {/* Submit Button */}
        <div className="mt-4 flex justify-end">
          <Button
            onClick={handleSubmitHeadline}
            disabled={!currentHeadline.trim()}
            className="flex items-center gap-2"
          >
            {currentIndex < prompts.length - 1 ? 'Next' : 'Finish'}
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>

      {/* Progress */}
      <div className="flex justify-center gap-2 mt-6">
        {prompts.map((prompt, index) => (
          <div
            key={prompt.id}
            className={cn(
              'w-3 h-3 rounded-full transition-colors',
              index < currentIndex
                ? 'bg-green-500'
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
