'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface StoryChoice {
  id: string;
  text: string;
  description?: string;
  icon?: React.ReactNode;
  traits: string[];
  nextSceneId?: string;
}

export interface StorySceneData {
  id: string;
  title: string;
  description: string;
  narrative: string;
  backgroundGradient: string;
  choices: StoryChoice[];
  world: 'creative' | 'analytical' | 'interpersonal' | 'practical';
}

interface StorySceneProps {
  scene: StorySceneData;
  onChoice: (choice: StoryChoice) => void;
  isTransitioning: boolean;
}

export function StoryScene({ scene, onChoice, isTransitioning }: StorySceneProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={scene.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className={cn(
          'min-h-screen w-full flex flex-col items-center justify-center p-6',
          scene.backgroundGradient
        )}
      >
        <div className="max-w-4xl w-full">
          {/* Scene Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <span className="text-white/60 text-sm uppercase tracking-wider">
              {scene.world.charAt(0).toUpperCase() + scene.world.slice(1)} World
            </span>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mt-2">
              {scene.title}
            </h1>
          </motion.div>

          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8"
          >
            <p className="text-lg md:text-xl text-white/90 leading-relaxed">
              {scene.narrative}
            </p>
          </motion.div>

          {/* Choices */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid md:grid-cols-2 gap-4"
          >
            {scene.choices.map((choice, index) => (
              <ChoiceCard
                key={choice.id}
                choice={choice}
                index={index}
                onSelect={() => onChoice(choice)}
                disabled={isTransitioning}
              />
            ))}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

interface ChoiceCardProps {
  choice: StoryChoice;
  index: number;
  onSelect: () => void;
  disabled: boolean;
}

function ChoiceCard({ choice, index, onSelect, disabled }: ChoiceCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.7 + index * 0.1 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'bg-white/20 backdrop-blur-md rounded-xl p-6 text-left transition-all duration-300',
        'hover:bg-white/30 border-2 border-transparent hover:border-white/40',
        'disabled:opacity-50 disabled:cursor-not-allowed'
      )}
    >
      {choice.icon && (
        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4 text-white">
          {choice.icon}
        </div>
      )}
      <h3 className="text-xl font-semibold text-white mb-2">{choice.text}</h3>
      {choice.description && (
        <p className="text-white/70 text-sm">{choice.description}</p>
      )}
    </motion.button>
  );
}
