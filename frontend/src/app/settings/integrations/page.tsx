'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

// Helper to format relative time
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  return `${Math.floor(diffInSeconds / 86400)} days ago`;
};
import {
  ChevronLeft,
  Youtube,
  Music,
  FileText,
  Mail,
  Bot,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Shield,
  Sparkles,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useDataImpact, DataImpact } from '@/hooks/useDataImpact';
import { DataImpactModal } from '@/components/notifications/DataImpactModal';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  connected: boolean;
  lastSync?: string;
  dataPoints?: number;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
}

const integrations: Integration[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Analyze your watch history and subscriptions to understand your interests',
    icon: <Youtube className="w-6 h-6" />,
    color: 'bg-red-500',
    connected: false,
    status: 'disconnected',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Your music and podcast preferences reveal learning interests and mood patterns',
    icon: <Music className="w-6 h-6" />,
    color: 'bg-green-500',
    connected: false,
    status: 'disconnected',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Connect your notes and databases to understand what topics you document',
    icon: <FileText className="w-6 h-6" />,
    color: 'bg-gray-900 dark:bg-gray-100 dark:text-gray-900',
    connected: false,
    status: 'disconnected',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Analyze communication patterns from email subject lines (content not read)',
    icon: <Mail className="w-6 h-6" />,
    color: 'bg-red-400',
    connected: false,
    status: 'disconnected',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    description: 'See what questions you ask AI to understand your curiosities',
    icon: <Bot className="w-6 h-6" />,
    color: 'bg-teal-500',
    connected: false,
    status: 'disconnected',
  },
];

// Generate realistic mock data that simulates what actual OAuth integrations would provide
// This creates diverse, personalized-looking data that varies per "session"
const getMockIntegrationData = (integrationId: string) => {
  // Use a simple seeded random based on current date to give consistent but varied data
  const seed = new Date().getDate();
  const variant = seed % 3; // Creates 3 different "personality" variants

  const mockDataVariants: Record<string, Array<{ categories: string[]; topics: string[]; patterns: string[]; summary: string }>> = {
    youtube: [
      {
        categories: ['Technology', 'Education', 'Science', 'Documentary'],
        topics: ['Machine Learning tutorials', 'Python programming', 'Data visualization', 'System design interviews', 'Tech company culture'],
        patterns: ['Prefers 15-30 min educational content', 'Most active between 7-9 PM', 'Completes 80% of videos watched', 'Frequent note-taking (pauses)'],
        summary: 'Strong interest in technical education with focus on data science and software engineering. Watches structured learning content and tech documentaries.',
      },
      {
        categories: ['Design', 'Art', 'Technology', 'Entrepreneurship'],
        topics: ['UI/UX case studies', 'Figma tutorials', 'Design systems', 'Startup founders interviews', 'Product launches'],
        patterns: ['Prefers case study format', 'Active during lunch breaks', 'Saves videos to "Watch Later" frequently', 'Engages with comments'],
        summary: 'Creative professional interested in product design and entrepreneurship. Consumes design-focused content and startup stories.',
      },
      {
        categories: ['Business', 'Finance', 'Self-improvement', 'Productivity'],
        topics: ['Management techniques', 'Financial analysis', 'Leadership styles', 'MBA concepts', 'Career development'],
        patterns: ['Listens at 1.5x speed', 'Morning viewer (6-8 AM)', 'Prefers long-form content (1hr+)', 'Creates playlists by topic'],
        summary: 'Business-minded individual focused on career growth and leadership development. Prefers in-depth analysis and educational content.',
      },
    ],
    spotify: [
      {
        categories: ['Technology Podcasts', 'Science', 'News', 'Ambient/Focus'],
        topics: ['AI & Future Tech', 'Lex Fridman Podcast', 'Huberman Lab', 'Deep work playlists', 'Coding music'],
        patterns: ['8+ hours weekly listening', 'Podcasts during commute', 'Lo-fi during work hours', 'Saves episodes for later'],
        summary: 'Tech-focused listener who uses podcasts for learning and ambient music for productivity. Intellectually curious with broad interests.',
      },
      {
        categories: ['Design Podcasts', 'Creativity', 'Interview Shows', 'Indie Music'],
        topics: ['Design Matters', '99% Invisible', 'Creative inspiration', 'New artist discovery', 'Mood playlists'],
        patterns: ['Evening listener', 'Creates mood boards with music', 'Discovery weekly enthusiast', 'Shares playlists'],
        summary: 'Creative professional who finds inspiration through design podcasts and diverse music. Uses Spotify for both learning and creative fuel.',
      },
      {
        categories: ['Business Podcasts', 'Entrepreneurship', 'Leadership', 'Classical/Jazz'],
        topics: ['How I Built This', 'Masters of Scale', 'Business strategy', 'Executive presence', 'Focus music'],
        patterns: ['Early morning routine', 'Business podcasts at gym', 'Classical during reading', 'Curated professional playlists'],
        summary: 'Business leader who consumes entrepreneurship content and uses classical music for focus. Values professional development.',
      },
    ],
    notion: [
      {
        categories: ['Technical Documentation', 'Learning Notes', 'Project Tracking', 'Code Snippets'],
        topics: ['Algorithm implementations', 'System design notes', 'Interview preparation', 'Reading list', 'Weekly goals'],
        patterns: ['Daily journaling', 'Code-heavy documentation', 'Linked databases', 'Template heavy usage'],
        summary: 'Organized technical professional who documents learning extensively. Uses Notion as a second brain for technical knowledge.',
      },
      {
        categories: ['Design Portfolio', 'Inspiration', 'Client Projects', 'Process Documentation'],
        topics: ['Case study drafts', 'Design research', 'Competitor analysis', 'Visual inspiration boards', 'Client feedback'],
        patterns: ['Visual-first organization', 'Gallery views preferred', 'Heavy image usage', 'Collaborative workspaces'],
        summary: 'Design professional using Notion for portfolio development and project management. Visual thinker with organized processes.',
      },
      {
        categories: ['Strategic Planning', 'OKRs', 'Meeting Notes', 'Team Wiki'],
        topics: ['Quarterly goals', 'Decision frameworks', 'Leadership reading', 'Team processes', 'Career planning'],
        patterns: ['Hierarchical structure', 'Template systems', 'Cross-linked pages', 'Regular reviews'],
        summary: 'Strategic thinker who uses Notion for goal-setting and team alignment. Methodical approach to personal and professional planning.',
      },
    ],
    gmail: [
      {
        categories: ['Tech Newsletters', 'Job Alerts', 'Learning Platforms', 'Open Source'],
        topics: ['TLDR Tech', 'Hacker News digest', 'LeetCode updates', 'GitHub notifications', 'Course completions'],
        patterns: ['Morning inbox review', 'Aggressive filtering', 'Low response time', 'Frequent unsubscribes'],
        summary: 'Tech-focused inbox with emphasis on staying current. Active in developer communities and continuous learning platforms.',
      },
      {
        categories: ['Design Resources', 'Industry News', 'Freelance', 'Community'],
        topics: ['Sidebar.io', 'Dense Discovery', 'Client communications', 'Design tool updates', 'Community invites'],
        patterns: ['Visual newsletter preference', 'Portfolio inquiries', 'Active in communities', 'Saves inspiration'],
        summary: 'Design professional inbox with focus on industry trends and potential opportunities. Active in design communities.',
      },
      {
        categories: ['Business Updates', 'Leadership', 'Networking', 'Events'],
        topics: ['HBR articles', 'Executive briefings', 'Conference invites', 'Alumni networks', 'Board updates'],
        patterns: ['High email volume', 'Quick delegation', 'Calendar-heavy', 'Executive assistant CC'],
        summary: 'Business professional with high-volume communication. Networker who stays connected through professional channels.',
      },
    ],
    chatgpt: [
      {
        categories: ['Coding Help', 'Technical Learning', 'Problem Solving', 'Documentation'],
        topics: ['Debug assistance', 'Code review', 'Architecture questions', 'Learning new frameworks', 'Writing documentation'],
        patterns: ['Long technical conversations', 'Iterative problem solving', 'Code-heavy prompts', 'Follow-up questions'],
        summary: 'Uses AI as a coding companion and learning tool. Asks thoughtful technical questions and iterates on solutions.',
      },
      {
        categories: ['Writing', 'Brainstorming', 'Research', 'Creative'],
        topics: ['Content ideation', 'Design briefs', 'User research questions', 'Presentation outlines', 'Creative writing'],
        patterns: ['Creative prompts', 'Refinement requests', 'Multiple alternatives', 'Tone adjustments'],
        summary: 'Creative user who leverages AI for ideation and writing assistance. Values multiple perspectives and iterations.',
      },
      {
        categories: ['Strategy', 'Analysis', 'Communication', 'Learning'],
        topics: ['Business frameworks', 'Email drafts', 'Presentation prep', 'Market analysis', 'Decision support'],
        patterns: ['Strategic questions', 'Professional writing', 'Summary requests', 'Framework application'],
        summary: 'Business professional using AI for strategic thinking and communication. Values structured analysis and clear writing.',
      },
    ],
  };

  const integrationData = mockDataVariants[integrationId]?.[variant];
  return integrationData || { categories: [], topics: [], patterns: [], summary: '' };
};

export default function IntegrationsPage() {
  const [integrationState, setIntegrationState] = useState<Record<string, Integration['status']>>(
    Object.fromEntries(integrations.map((i) => [i.id, i.status]))
  );
  const [syncTimestamps, setSyncTimestamps] = useState<Record<string, Date>>({});
  const [dataPoints, setDataPoints] = useState<Record<string, number>>({});
  const [lastImpacts, setLastImpacts] = useState<Record<string, DataImpact>>({});
  const [viewingImpact, setViewingImpact] = useState<DataImpact | null>(null);

  const { connectWithImpact, isAnalyzing, impact, showImpactModal, dismissImpact } = useDataImpact();

  const handleConnect = async (integrationId: string) => {
    setIntegrationState((prev) => ({ ...prev, [integrationId]: 'syncing' }));

    try {
      // Simulate OAuth delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Get mock data for the integration
      const mockData = getMockIntegrationData(integrationId);
      const integration = integrations.find((i) => i.id === integrationId);

      // Convert patterns array to object for type compatibility
      const dataForStorage = {
        ...mockData,
        patterns: mockData.patterns.reduce((acc, pattern, idx) => {
          acc[`pattern_${idx}`] = pattern;
          return acc;
        }, {} as Record<string, string>),
      };

      // Use the new impact-aware connection
      const impactResult = await connectWithImpact(
        integration?.name || integrationId,
        dataForStorage
      );

      if (impactResult) {
        setLastImpacts((prev) => ({ ...prev, [integrationId]: impactResult }));
      }

      // Set sync timestamp and simulated data points
      setSyncTimestamps((prev) => ({ ...prev, [integrationId]: new Date() }));
      const mockDataPointCount = Math.floor(Math.random() * 2000) + 500;
      setDataPoints((prev) => ({ ...prev, [integrationId]: mockDataPointCount }));

      setIntegrationState((prev) => ({ ...prev, [integrationId]: 'connected' }));
    } catch (error) {
      console.error('Failed to connect integration:', error);
      setIntegrationState((prev) => ({ ...prev, [integrationId]: 'error' }));
    }
  };

  const handleDisconnect = (integrationId: string) => {
    setIntegrationState((prev) => ({ ...prev, [integrationId]: 'disconnected' }));
    setLastImpacts((prev) => {
      const newImpacts = { ...prev };
      delete newImpacts[integrationId];
      return newImpacts;
    });
  };

  const handleSync = async (integrationId: string) => {
    setIntegrationState((prev) => ({ ...prev, [integrationId]: 'syncing' }));

    try {
      // Simulate sync delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const mockData = getMockIntegrationData(integrationId);
      const integration = integrations.find((i) => i.id === integrationId);

      // Re-sync data with impact analysis
      const dataForStorage = {
        ...mockData,
        patterns: mockData.patterns.reduce((acc, pattern, idx) => {
          acc[`pattern_${idx}`] = pattern;
          return acc;
        }, {} as Record<string, string>),
      };

      const impactResult = await connectWithImpact(
        integration?.name || integrationId,
        dataForStorage
      );

      if (impactResult) {
        setLastImpacts((prev) => ({ ...prev, [integrationId]: impactResult }));
      }

      // Update sync timestamp and potentially add more data points
      setSyncTimestamps((prev) => ({ ...prev, [integrationId]: new Date() }));
      setDataPoints((prev) => ({
        ...prev,
        [integrationId]: (prev[integrationId] || 0) + Math.floor(Math.random() * 100) + 50
      }));

      setIntegrationState((prev) => ({ ...prev, [integrationId]: 'connected' }));
    } catch (error) {
      console.error('Failed to sync integration:', error);
      setIntegrationState((prev) => ({ ...prev, [integrationId]: 'error' }));
    }
  };

  const handleViewImpact = (integrationId: string) => {
    const savedImpact = lastImpacts[integrationId];
    if (savedImpact) {
      setViewingImpact(savedImpact);
    }
  };

  const connectedCount = Object.values(integrationState).filter((s) => s === 'connected').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-display font-bold text-gray-900 dark:text-white">Data Integrations</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Connect your accounts for better insights</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Privacy Notice */}
        <Card className="mb-8 border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5" />
              <div>
                <h3 className="font-semibold text-primary-900 dark:text-primary-100">Your Privacy Matters</h3>
                <p className="text-sm text-primary-700 dark:text-primary-300 mt-1">
                  We only analyze metadata and patterns—we never read your actual content.
                  All data is encrypted and you can disconnect anytime.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Impact Summary Banner (shows when connections exist) */}
        {connectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="bg-gradient-to-r from-primary-500/10 via-secondary-500/10 to-accent-500/10 border-0">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-gray-800 rounded-lg">
                    <Sparkles className="w-5 h-5 text-secondary-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {connectedCount} data source{connectedCount > 1 ? 's' : ''} connected
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Your career recommendations are now more personalized
                    </p>
                  </div>
                  <Link href="/dashboard">
                    <Button size="sm" variant="outline">
                      View Dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Connection Status */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Available Integrations</h2>
          <Badge variant={connectedCount > 0 ? 'success' : 'default'}>
            {connectedCount} of {integrations.length} connected
          </Badge>
        </div>

        {/* Integration Cards */}
        <div className="space-y-4">
          {integrations.map((integration, index) => {
            const status = integrationState[integration.id];
            const hasImpact = !!lastImpacts[integration.id];
            const isThisAnalyzing = isAnalyzing && status === 'syncing';

            return (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={cn(status === 'connected' && 'border-green-200 dark:border-green-800')}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center text-white',
                          integration.color
                        )}
                      >
                        {integration.icon}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{integration.name}</h3>
                          {status === 'connected' && (
                            <Badge variant="success" size="sm">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Connected
                            </Badge>
                          )}
                          {status === 'syncing' && (
                            <Badge variant="primary" size="sm">
                              <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                              {isThisAnalyzing ? 'Analyzing...' : 'Syncing...'}
                            </Badge>
                          )}
                          {status === 'error' && (
                            <Badge variant="error" size="sm">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Error
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{integration.description}</p>

                        {status === 'connected' && (
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                            <span>
                              Last synced: {syncTimestamps[integration.id]
                                ? formatRelativeTime(syncTimestamps[integration.id])
                                : 'just now'}
                            </span>
                            <span>•</span>
                            <span>{dataPoints[integration.id]?.toLocaleString() || '0'} data points</span>
                            {hasImpact && (
                              <>
                                <span>•</span>
                                <button
                                  onClick={() => handleViewImpact(integration.id)}
                                  className="flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                                >
                                  <Eye className="w-3 h-3" />
                                  View Impact
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {status === 'connected' ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSync(integration.id)}
                              disabled={integrationState[integration.id] === 'syncing'}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDisconnect(integration.id)}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleConnect(integration.id)}
                            disabled={status === 'syncing'}
                          >
                            {status === 'syncing' ? 'Connecting...' : 'Connect'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Coming Soon */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Coming Soon
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {['LinkedIn', 'GitHub', 'Goodreads'].map((name) => (
              <Card key={name} className="opacity-60">
                <CardContent className="p-4 text-center">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">What data do you collect?</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  We only collect metadata like video categories, genres, and patterns—never actual content.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Can I delete my data?</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Yes, you can disconnect any integration and request full data deletion anytime.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">How does this improve recommendations?</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  More data sources give us a complete picture of your interests, leading to more accurate career matches.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Data Impact Modal - for new connections */}
      <DataImpactModal
        isOpen={showImpactModal}
        onClose={dismissImpact}
        impact={impact}
      />

      {/* Data Impact Modal - for viewing past impacts */}
      <DataImpactModal
        isOpen={!!viewingImpact}
        onClose={() => setViewingImpact(null)}
        impact={viewingImpact}
      />
    </div>
  );
}
