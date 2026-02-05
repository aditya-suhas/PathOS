'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronLeft,
  PlayCircle,
  Clock,
  Star,
  ExternalLink,
  Filter,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, Badge, Button, Progress } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface Simulation {
  id: string;
  title: string;
  company: string;
  description: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  provider: 'forage' | 'coursera' | 'internal' | 'youtube';
  url: string;
  rating: number;
  completions: number;
  completed?: boolean;
  matchScore?: number;
}

const simulations: Simulation[] = [
  {
    id: '1',
    title: 'Product Design Virtual Experience',
    company: 'Accenture',
    description: 'Experience what it\'s like to work as a Product Designer at a global consulting firm. Design user interfaces and create prototypes.',
    duration: '4-5 hours',
    difficulty: 'beginner',
    category: 'Product Design',
    provider: 'forage',
    url: 'https://theforage.com/virtual-experience/accenture-product-design',
    rating: 4.7,
    completions: 12500,
    matchScore: 95,
  },
  {
    id: '2',
    title: 'UX Design Process Simulation',
    company: 'Google',
    description: 'Walk through the entire UX design process from research to high-fidelity prototypes.',
    duration: '6-8 hours',
    difficulty: 'intermediate',
    category: 'UX Design',
    provider: 'coursera',
    url: 'https://coursera.org/google-ux-simulation',
    rating: 4.8,
    completions: 8700,
    matchScore: 92,
    completed: true,
  },
  {
    id: '3',
    title: 'Design Sprint Workshop',
    company: 'IDEO',
    description: 'Experience a condensed design sprint, solving a real-world problem in 5 simulated days.',
    duration: '3-4 hours',
    difficulty: 'intermediate',
    category: 'Design Thinking',
    provider: 'internal',
    url: '#',
    rating: 4.9,
    completions: 3200,
    matchScore: 88,
  },
  {
    id: '4',
    title: 'Mobile App Redesign Challenge',
    company: 'Airbnb',
    description: 'Redesign a key feature of a popular mobile app and present your design decisions.',
    duration: '5-6 hours',
    difficulty: 'advanced',
    category: 'Mobile Design',
    provider: 'forage',
    url: 'https://theforage.com/virtual-experience/airbnb-design',
    rating: 4.6,
    completions: 5400,
    matchScore: 85,
  },
  {
    id: '5',
    title: 'Design System Creation',
    company: 'Figma',
    description: 'Build a comprehensive design system from scratch using Figma\'s latest features.',
    duration: '8-10 hours',
    difficulty: 'advanced',
    category: 'Design Systems',
    provider: 'youtube',
    url: 'https://youtube.com/figma-design-systems',
    rating: 4.5,
    completions: 15000,
    matchScore: 82,
  },
  {
    id: '6',
    title: 'User Research Deep Dive',
    company: 'Meta',
    description: 'Conduct user research, analyze data, and present actionable insights.',
    duration: '4-5 hours',
    difficulty: 'intermediate',
    category: 'UX Research',
    provider: 'forage',
    url: 'https://theforage.com/virtual-experience/meta-ux-research',
    rating: 4.7,
    completions: 6800,
    matchScore: 90,
    completed: true,
  },
];

const categories = ['All', 'Product Design', 'UX Design', 'Design Thinking', 'Mobile Design', 'Design Systems', 'UX Research'];
const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function SimulationsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  const filteredSimulations = simulations.filter((sim) => {
    const categoryMatch = selectedCategory === 'All' || sim.category === selectedCategory;
    const difficultyMatch = selectedDifficulty === 'All' || sim.difficulty === selectedDifficulty.toLowerCase();
    return categoryMatch && difficultyMatch;
  });

  const completedCount = simulations.filter((s) => s.completed).length;

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    intermediate: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    advanced: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  };

  const providerLogos = {
    forage: '🎯',
    coursera: '📚',
    internal: '⭐',
    youtube: '▶️',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-display font-bold text-gray-900 dark:text-white">Career Simulations</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Experience a day in your future career</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="success">
                <CheckCircle className="w-3 h-3 mr-1" />
                {completedCount} Completed
              </Badge>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Banner */}
        <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-6 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">Your Simulation Journey</h2>
              <p className="text-white/80">Complete simulations to validate your career interests</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">{completedCount}/{simulations.length}</p>
              <p className="text-white/80 text-sm">Simulations completed</p>
            </div>
          </div>
          <Progress
            value={(completedCount / simulations.length) * 100}
            className="mt-4"
            variant="default"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  selectedCategory === category
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="flex gap-2 ml-auto">
            {difficulties.map((difficulty) => (
              <button
                key={difficulty}
                onClick={() => setSelectedDifficulty(difficulty)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  selectedDifficulty === difficulty
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
              >
                {difficulty}
              </button>
            ))}
          </div>
        </div>

        {/* Simulations Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSimulations.map((simulation, index) => (
            <motion.div
              key={simulation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card hover className="h-full flex flex-col">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{providerLogos[simulation.provider]}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {simulation.provider}
                      </span>
                    </div>
                    {simulation.completed && (
                      <Badge variant="success" size="sm">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Done
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{simulation.title}</h3>
                  <p className="text-sm text-primary-600 dark:text-primary-400 font-medium mb-2">{simulation.company}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1">{simulation.description}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className={difficultyColors[simulation.difficulty]} size="sm">
                      {simulation.difficulty}
                    </Badge>
                    <Badge variant="default" size="sm">
                      <Clock className="w-3 h-3 mr-1" />
                      {simulation.duration}
                    </Badge>
                    {simulation.matchScore && (
                      <Badge variant="primary" size="sm">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {simulation.matchScore}% match
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-current" />
                      <span className="text-sm font-medium dark:text-white">{simulation.rating}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        ({simulation.completions.toLocaleString()})
                      </span>
                    </div>
                    <a
                      href={simulation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" className="flex items-center gap-1">
                        {simulation.completed ? 'Review' : 'Start'}
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredSimulations.length === 0 && (
          <div className="text-center py-12">
            <PlayCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No simulations match your filters</p>
          </div>
        )}
      </main>
    </div>
  );
}
