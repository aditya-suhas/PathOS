'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronLeft,
  Users,
  MessageCircle,
  Calendar,
  Star,
  MapPin,
  Briefcase,
  X,
  Heart,
  ChevronRight,
  Video,
  Clock,
} from 'lucide-react';
import { Card, CardContent, Badge, Button } from '@/components/ui';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useMentorStore, mentorsDatabase, Mentor } from '@/stores/mentorStore';

export default function MentorsPage() {
  const { matchedMentors, passedMentors, addMatch, addPassed, isMatched, isPassed, getLastMessage } = useMentorStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  // Filter out already matched or passed mentors
  const availableMentors = mentorsDatabase.filter(
    (m) => !isMatched(m.id) && !isPassed(m.id)
  );

  // Get current mentor
  const currentMentor = availableMentors[currentIndex];

  // Reset current index if out of bounds
  useEffect(() => {
    if (currentIndex >= availableMentors.length && availableMentors.length > 0) {
      setCurrentIndex(0);
    }
  }, [availableMentors.length, currentIndex]);

  const handleSwipe = (liked: boolean) => {
    if (!currentMentor) return;

    if (liked) {
      addMatch(currentMentor);
    } else {
      addPassed(currentMentor.id);
    }

    setDirection(liked ? 1 : -1);

    // Move to next mentor after animation
    setTimeout(() => {
      if (currentIndex < availableMentors.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
      setDirection(0);
    }, 300);
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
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
                <h1 className="font-display font-bold text-gray-900 dark:text-white">Find Your Mentor</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Connect with professionals in your field</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/mentors/matches">
                <Badge variant="primary" className="cursor-pointer hover:opacity-80 transition-opacity">
                  <Heart className="w-3 h-3 mr-1" />
                  {matchedMentors.length} Matches
                </Badge>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {availableMentors.length > 0 && currentMentor ? (
          <>
            {/* Mentor Card */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentMentor.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <Card className="overflow-hidden">
                  {/* Header with gradient */}
                  <div className="h-32 bg-gradient-to-r from-primary-500 to-secondary-500 relative">
                    <div className="absolute -bottom-12 left-6">
                      <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-800 p-1">
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center text-3xl font-bold text-gray-500 dark:text-gray-300">
                          {currentMentor.name.charAt(0)}
                        </div>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-white/20 text-white border-none">
                        {currentMentor.matchScore}% Match
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="pt-16 pb-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{currentMentor.name}</h2>
                        <p className="text-primary-600 dark:text-primary-400 font-medium">{currentMentor.title}</p>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{currentMentor.company}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded-lg">
                        <Star className="w-4 h-4 text-amber-500 fill-current" />
                        <span className="font-semibold text-amber-700 dark:text-amber-300">{currentMentor.rating}</span>
                        <span className="text-amber-600 dark:text-amber-400 text-sm">({currentMentor.reviewCount})</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {currentMentor.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {currentMentor.yearsExperience} years
                      </span>
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 mb-6">{currentMentor.bio}</p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {currentMentor.expertise.map((skill) => (
                        <Badge key={skill} variant="secondary" size="sm">
                          {skill}
                        </Badge>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-primary-500" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Availability</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {currentMentor.availability}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-accent-500" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Response Time</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {currentMentor.responseTime}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex justify-center gap-6 mt-8">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSwipe(false)}
                className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:shadow-xl transition-all"
              >
                <X className="w-8 h-8" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSwipe(true)}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 shadow-lg flex items-center justify-center text-white hover:shadow-xl transition-all"
              >
                <Heart className="w-8 h-8" />
              </motion.button>
            </div>

            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
              {availableMentors.length - currentIndex - 1} more mentors to discover
            </p>
          </>
        ) : (
          /* No more mentors */
          <Card className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">You've seen all mentors!</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {matchedMentors.length > 0
                ? `You have ${matchedMentors.length} matches. Connect with them now!`
                : 'Check back later for new mentors.'}
            </p>
            {matchedMentors.length > 0 && (
              <Link href="/mentors/matches">
                <Button>View Your Matches</Button>
              </Link>
            )}
          </Card>
        )}

        {/* Your Matches Preview */}
        {matchedMentors.length > 0 && availableMentors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Your Matches</h3>
              <Link
                href="/mentors/matches"
                className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1"
              >
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {matchedMentors.slice(0, 5).map((mentor) => {
                const lastMessage = getLastMessage(mentor.id);
                return (
                  <Card key={mentor.id} className="min-w-[200px] p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold">
                        {mentor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{mentor.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{mentor.company}</p>
                      </div>
                    </div>
                    {lastMessage && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                        {lastMessage.content}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Link href={`/mentors/chat/${mentor.id}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          {lastMessage ? 'Chat' : 'Message'}
                        </Button>
                      </Link>
                      <Button size="sm" className="flex-1">
                        <Video className="w-3 h-3 mr-1" />
                        Book
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
