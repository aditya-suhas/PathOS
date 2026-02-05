'use client';

import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Brain,
  Map,
  Users,
  PlayCircle,
  Settings,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Calendar,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Progress, Badge } from '@/components/ui';
import { useAssessmentStore } from '@/stores/assessmentStore';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { RoadmapPreview } from '@/components/dashboard/RoadmapPreview';
import { MemoryGraph } from '@/components/memory/MemoryGraph';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const { results } = useAssessmentStore();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const careerMatches = results?.careerMatches || [
    { title: 'Product Designer', matchPercentage: 92, description: '', traits: [], category: 'creative' },
    { title: 'UX Researcher', matchPercentage: 87, description: '', traits: [], category: 'creative' },
    { title: 'Creative Director', matchPercentage: 84, description: '', traits: [], category: 'creative' },
  ];

  const topTraits = results?.topTraits || [
    { trait: 'Creative Thinking', score: 85, description: '' },
    { trait: 'Analytical Reasoning', score: 72, description: '' },
    { trait: 'Leadership', score: 68, description: '' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg" />
              <span className="font-display text-xl font-bold dark:text-white">PathOS</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="text-primary-600 dark:text-primary-400 font-medium">
                Dashboard
              </Link>
              <Link href="/roadmap" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                Roadmap
              </Link>
              <Link href="/simulations" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                Simulations
              </Link>
              <Link href="/mentors" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                Mentors
              </Link>
              <ThemeToggle />
              <Link href="/settings/integrations" className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">
            Welcome back{session?.user?.name ? `, ${session.user.name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Here's an overview of your career discovery journey.
          </p>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              icon: <Target className="w-5 h-5" />,
              label: 'Career Match',
              value: `${careerMatches[0]?.matchPercentage || 0}%`,
              subtext: careerMatches[0]?.title || 'Take assessment',
              color: 'text-primary-600 bg-primary-50 dark:bg-primary-900/30',
            },
            {
              icon: <TrendingUp className="w-5 h-5" />,
              label: 'Roadmap Progress',
              value: '23%',
              subtext: '3 of 13 milestones',
              color: 'text-accent-600 bg-accent-50 dark:bg-accent-900/30',
            },
            {
              icon: <PlayCircle className="w-5 h-5" />,
              label: 'Simulations',
              value: '2',
              subtext: 'Completed this week',
              color: 'text-secondary-600 bg-secondary-50 dark:bg-secondary-900/30',
            },
            {
              icon: <Calendar className="w-5 h-5" />,
              label: 'Next Mentor Call',
              value: 'Thu',
              subtext: '2:00 PM with Sarah',
              color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30',
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-4">
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${stat.color}`}>{stat.icon}</div>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</span>
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-3">{stat.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stat.subtext}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Roadmap Preview - Prominent Position */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <RoadmapPreview
            careerPath={careerMatches[0]?.title || 'Product Designer'}
            currentPhase={1}
            totalPhases={4}
            progress={23}
          />
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Career Matches - Now below roadmap */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="md:col-span-2"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-primary-500" />
                    Your Career Matches
                  </CardTitle>
                  <Link
                    href="/careers"
                    className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1"
                  >
                    View all <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {careerMatches.map((career, index) => (
                    <div
                      key={career.title}
                      className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{career.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={career.matchPercentage} className="flex-1 h-2" />
                          <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                            {career.matchPercentage}%
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Top Traits */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary-500" />
                  Your Top Traits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topTraits.map((trait) => (
                    <div key={trait.trait}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{trait.trait}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{trait.score}%</span>
                      </div>
                      <Progress value={trait.score} variant="gradient" size="sm" />
                    </div>
                  ))}
                </div>
                <Link
                  href="/assessment"
                  className="mt-4 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1"
                >
                  Retake assessment <ChevronRight className="w-4 h-4" />
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              {
                icon: <Map className="w-6 h-6" />,
                title: 'View Roadmap',
                description: 'See your personalized path',
                href: '/roadmap',
                gradient: 'from-primary-500 to-cyan-500',
              },
              {
                icon: <PlayCircle className="w-6 h-6" />,
                title: 'Try Simulation',
                description: 'Experience a day in the job',
                href: '/simulations',
                gradient: 'from-secondary-500 to-pink-500',
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: 'Find Mentor',
                description: 'Connect with professionals',
                href: '/mentors',
                gradient: 'from-accent-500 to-emerald-500',
              },
              {
                icon: <Brain className="w-6 h-6" />,
                title: 'Connect Data',
                description: 'Add YouTube, Spotify & more',
                href: '/settings/integrations',
                gradient: 'from-amber-500 to-orange-500',
              },
            ].map((action) => (
              <Link key={action.title} href={action.href}>
                <Card hover className="h-full">
                  <CardContent className="pt-6">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-white mb-4`}
                    >
                      {action.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{action.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{action.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Connected Data + Memory Graph */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Connected Data Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-5 gap-4">
                {[
                  { name: 'YouTube', connected: false, icon: '📺' },
                  { name: 'Spotify', connected: false, icon: '🎵' },
                  { name: 'Notion', connected: false, icon: '📝' },
                  { name: 'Gmail', connected: false, icon: '📧' },
                  { name: 'ChatGPT', connected: false, icon: '🤖' },
                ].map((source) => (
                  <Link
                    key={source.name}
                    href="/settings/integrations"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                  >
                    <span className="text-2xl">{source.icon}</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{source.name}</span>
                    <Badge variant={source.connected ? 'success' : 'default'} size="sm">
                      {source.connected ? 'Connected' : 'Connect'}
                    </Badge>
                  </Link>
                ))}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                Connect more data sources for better career recommendations. Your data is encrypted and never shared.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Memory Graph - Under Connected Data */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-6"
        >
          <MemoryGraph height={400} />
        </motion.div>
      </main>
    </div>
  );
}
