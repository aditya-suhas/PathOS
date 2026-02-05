'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { StoryScene, StoryChoice, StorySceneData } from '@/components/assessment/StoryScene';
import { ProgressJourney, WorldType } from '@/components/assessment/ProgressJourney';
import { ResultsReveal } from '@/components/assessment/ResultsReveal';
import {
  LogicPuzzle,
  HeadlineWriter,
  CreativeCanvas,
  CodeFlow,
} from '@/components/assessment/microtasks';
import { storyScenes, getNextScene, microtaskSequence } from '@/data/storyQuiz';
import { useAssessmentStore } from '@/stores/assessmentStore';

type AssessmentPhase = 'story' | 'microtask' | 'calculating' | 'results';
type MicrotaskType = 'creative-canvas' | 'logic-puzzle' | 'code-flow' | 'headline-writer';

export default function AssessmentPage() {
  const router = useRouter();
  const {
    responses,
    microtaskResults,
    results,
    isStoringResults,
    storageError,
    storageSuccess,
    addResponse,
    addMicrotaskResult,
    calculateResults,
  } = useAssessmentStore();

  const [phase, setPhase] = useState<AssessmentPhase>('story');
  const [currentScene, setCurrentScene] = useState<StorySceneData>(storyScenes[0]);
  const [currentMicrotaskIndex, setCurrentMicrotaskIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [sceneHistory, setSceneHistory] = useState<string[]>(['intro']);
  const sceneStartTime = useRef<number>(Date.now());
  const microtaskStartTime = useRef<number>(Date.now());

  const worldProgress = [
    { world: 'creative' as WorldType, visited: 0, total: 3 },
    { world: 'analytical' as WorldType, visited: 0, total: 3 },
    { world: 'interpersonal' as WorldType, visited: 0, total: 3 },
    { world: 'practical' as WorldType, visited: 0, total: 3 },
  ];

  // Calculate world progress based on scene history
  sceneHistory.forEach((sceneId) => {
    const scene = storyScenes.find((s) => s.id === sceneId);
    if (scene) {
      const worldIndex = worldProgress.findIndex((w) => w.world === scene.world);
      if (worldIndex !== -1) {
        worldProgress[worldIndex].visited++;
      }
    }
  });

  const totalSteps = 5 + microtaskSequence.length; // 5 story scenes + microtasks
  const currentStep = sceneHistory.length + (phase === 'microtask' ? currentMicrotaskIndex : 0);

  const handleStoryChoice = useCallback(
    (choice: StoryChoice) => {
      setIsTransitioning(true);
      const timeToDecide = Date.now() - sceneStartTime.current;

      addResponse({
        sceneId: currentScene.id,
        choiceId: choice.id,
        choiceText: choice.text,
        traits: choice.traits,
        timestamp: Date.now(),
        timeToDecide,
      });

      setTimeout(() => {
        const next = getNextScene(currentScene.id, choice.id);

        if (next === 'microtask') {
          setPhase('microtask');
          microtaskStartTime.current = Date.now();
        } else if (next) {
          setCurrentScene(next);
          setSceneHistory((prev) => [...prev, next.id]);
          sceneStartTime.current = Date.now();
        }

        setIsTransitioning(false);
      }, 500);
    },
    [currentScene, addResponse]
  );

  const handleMicrotaskComplete = useCallback(
    async (type: MicrotaskType, result: any, behavioralSignals: any[] = []) => {
      const duration = Date.now() - microtaskStartTime.current;

      addMicrotaskResult({
        type,
        result,
        behavioralSignals,
        timestamp: Date.now(),
        duration,
      });

      if (currentMicrotaskIndex < microtaskSequence.length - 1) {
        setCurrentMicrotaskIndex((prev) => prev + 1);
        microtaskStartTime.current = Date.now();
      } else {
        setPhase('calculating');
        await calculateResults();
        setPhase('results');
      }
    },
    [currentMicrotaskIndex, addMicrotaskResult, calculateResults]
  );

  const handleResultsContinue = () => {
    router.push('/dashboard');
  };

  const renderMicrotask = () => {
    const currentMicrotask = microtaskSequence[currentMicrotaskIndex];

    switch (currentMicrotask) {
      case 'creative-canvas':
        return (
          <CreativeCanvas
            onComplete={(result, signals) => handleMicrotaskComplete('creative-canvas', result, signals)}
          />
        );
      case 'logic-puzzle':
        return (
          <LogicPuzzle
            onComplete={(result, signals) => handleMicrotaskComplete('logic-puzzle', result, signals)}
          />
        );
      case 'code-flow':
        return (
          <CodeFlow
            onComplete={(result, signals) => handleMicrotaskComplete('code-flow', result, signals)}
          />
        );
      case 'headline-writer':
        return (
          <HeadlineWriter
            onComplete={(result, signals) => handleMicrotaskComplete('headline-writer', result, signals)}
          />
        );
      default:
        return null;
    }
  };

  // Use actual results from the assessment store
  const displayTraits = results?.topTraits || [];
  const displayCareers = results?.careerMatches || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {phase !== 'results' && (
        <ProgressJourney
          currentWorld={currentScene.world}
          worldProgress={worldProgress}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
      )}

      <AnimatePresence mode="wait">
        {phase === 'story' && (
          <motion.div
            key="story"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <StoryScene
              scene={currentScene}
              onChoice={handleStoryChoice}
              isTransitioning={isTransitioning}
            />
          </motion.div>
        )}

        {phase === 'microtask' && (
          <motion.div
            key={`microtask-${currentMicrotaskIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20"
          >
            {renderMicrotask()}
          </motion.div>
        )}

        {phase === 'calculating' && (
          <motion.div
            key="calculating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center"
          >
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Analyzing your responses...
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                We&apos;re building your personalized career profile
              </p>
            </div>
          </motion.div>
        )}

        {phase === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {storageError && (
              <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg text-sm">
                {storageError}
              </div>
            )}
            <ResultsReveal
              traits={displayTraits}
              topCareers={displayCareers}
              onContinue={handleResultsContinue}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
