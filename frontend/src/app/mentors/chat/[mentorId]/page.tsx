'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Star, MapPin, Briefcase, Calendar, Clock, Video } from 'lucide-react';
import { Card, CardContent, Badge, Button } from '@/components/ui';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ChatInterface } from '@/components/mentors/ChatInterface';
import { useMentorStore, mentorsDatabase } from '@/stores/mentorStore';
import { cn } from '@/lib/utils';

export default function MentorChatPage() {
  const params = useParams();
  const mentorId = params.mentorId as string;
  const { isMatched } = useMentorStore();

  // Find the mentor from the database
  const mentor = mentorsDatabase.find((m) => m.id === mentorId);

  if (!mentor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Mentor not found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            This mentor doesn't exist or has been removed.
          </p>
          <Link href="/mentors">
            <Button>Back to Mentors</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/mentors/matches"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold">
                  {mentor.name.charAt(0)}
                </div>
                <div>
                  <h1 className="font-semibold text-gray-900 dark:text-white">{mentor.name}</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {mentor.title} at {mentor.company}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" variant="outline">
                <Video className="w-4 h-4 mr-2" />
                Book Call
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          <ChatInterface mentor={mentor} className="flex-1" />
        </div>

        {/* Mentor info sidebar */}
        <aside className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
          <div className="p-6">
            {/* Mentor header */}
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-3xl mx-auto mb-3">
                {mentor.name.charAt(0)}
              </div>
              <h2 className="font-bold text-xl text-gray-900 dark:text-white">{mentor.name}</h2>
              <p className="text-primary-600 dark:text-primary-400 text-sm">{mentor.title}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{mentor.company}</p>

              {/* Rating */}
              <div className="flex items-center justify-center gap-1 mt-2">
                <Star className="w-4 h-4 text-amber-500 fill-current" />
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  {mentor.rating}
                </span>
                <span className="text-gray-400">({mentor.reviewCount} reviews)</span>
              </div>

              {/* Match badge */}
              {isMatched(mentor.id) && (
                <Badge variant="success" className="mt-2">
                  Matched
                </Badge>
              )}
            </div>

            {/* Quick info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">{mentor.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Briefcase className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">
                  {mentor.yearsExperience} years experience
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">{mentor.availability}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">
                  Responds {mentor.responseTime}
                </span>
              </div>
            </div>

            {/* Bio */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">About</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{mentor.bio}</p>
            </div>

            {/* Expertise */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {mentor.expertise.map((skill) => (
                  <Badge key={skill} variant="secondary" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button className="w-full">
                <Video className="w-4 h-4 mr-2" />
                Schedule a Call
              </Button>
              <Button variant="outline" className="w-full">
                View Full Profile
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
