'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronLeft,
  MessageCircle,
  Video,
  Star,
  MapPin,
  Briefcase,
  Clock,
  Users,
} from 'lucide-react';
import { Card, CardContent, Badge, Button } from '@/components/ui';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useMentorStore, mentorsDatabase } from '@/stores/mentorStore';
import { cn } from '@/lib/utils';

export default function MentorMatchesPage() {
  const { matchedMentors, getLastMessage, removeMatch } = useMentorStore();

  // If no matches in store, show demo matches
  const displayMentors =
    matchedMentors.length > 0 ? matchedMentors : mentorsDatabase.slice(0, 2);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/mentors"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-display font-bold text-gray-900 dark:text-white">
                  Your Matches
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {displayMentors.length} mentor{displayMentors.length !== 1 ? 's' : ''} matched
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {displayMentors.length === 0 ? (
          <Card className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No matches yet
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start swiping to find mentors that match your career goals!
            </p>
            <Link href="/mentors">
              <Button>Find Mentors</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {displayMentors.map((mentor, index) => {
              const lastMessage = getLastMessage(mentor.id);

              return (
                <motion.div
                  key={mentor.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Mentor avatar and basic info */}
                        <div className="flex-shrink-0 p-6 bg-gradient-to-br from-primary-500/10 to-secondary-500/10">
                          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-2xl">
                            {mentor.name.charAt(0)}
                          </div>
                        </div>

                        {/* Mentor details */}
                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                {mentor.name}
                              </h3>
                              <p className="text-primary-600 dark:text-primary-400 text-sm">
                                {mentor.title}
                              </p>
                              <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {mentor.company}
                              </p>
                            </div>
                            <Badge variant="success">{mentor.matchScore}% Match</Badge>
                          </div>

                          {/* Quick stats */}
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-amber-500 fill-current" />
                              {mentor.rating}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {mentor.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              {mentor.yearsExperience} years
                            </span>
                          </div>

                          {/* Expertise tags */}
                          <div className="flex flex-wrap gap-2 mb-4">
                            {mentor.expertise.map((skill) => (
                              <Badge key={skill} variant="secondary" size="sm">
                                {skill}
                              </Badge>
                            ))}
                          </div>

                          {/* Last message preview */}
                          {lastMessage && (
                            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-4">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                {lastMessage.role === 'user' ? 'You' : mentor.name}:{' '}
                                <span className="text-gray-400">
                                  {new Date(lastMessage.timestamp).toLocaleDateString()}
                                </span>
                              </p>
                              <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                                {lastMessage.content}
                              </p>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-3">
                            <Link href={`/mentors/chat/${mentor.id}`} className="flex-1">
                              <Button className="w-full">
                                <MessageCircle className="w-4 h-4 mr-2" />
                                {lastMessage ? 'Continue Chat' : 'Send Message'}
                              </Button>
                            </Link>
                            <Button variant="outline">
                              <Video className="w-4 h-4 mr-2" />
                              Book Call
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* CTA to find more mentors */}
        {displayMentors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center"
          >
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Looking for more mentors? Keep swiping to find your perfect match.
            </p>
            <Link href="/mentors">
              <Button variant="outline">
                <Users className="w-4 h-4 mr-2" />
                Find More Mentors
              </Button>
            </Link>
          </motion.div>
        )}
      </main>
    </div>
  );
}
