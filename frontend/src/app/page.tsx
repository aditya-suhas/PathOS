'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Map, Users, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function Home() {
  const { data: session } = useSession();

  const features = [
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Visual Story Quiz',
      description: 'Discover your strengths through immersive scenarios, not boring questionnaires.',
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'The Brain',
      description: 'AI-powered analysis of your behavior patterns to understand what truly drives you.',
    },
    {
      icon: <Map className="w-8 h-8" />,
      title: 'Personalized Roadmap',
      description: 'Get a step-by-step guide with exact courses, projects, and milestones.',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Mentor Matching',
      description: 'Connect with professionals who walked the path you want to take.',
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-50 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg" />
              <span className="font-display text-xl font-bold dark:text-white">PathOS</span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              {session ? (
                <Link
                  href="/dashboard"
                  className="btn-primary flex items-center gap-2"
                >
                  Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link href="/auth/signin" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                    Sign In
                  </Link>
                  <Link href="/auth/signin" className="btn-primary">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Your Career Path,{' '}
              <span className="bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                Decoded
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
              Stop guessing about your future. PathOS analyzes your real behavior patterns
              to recommend careers you'll actually love—and shows you exactly how to get there.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/assessment"
                className="btn-primary text-lg px-8 py-3 flex items-center justify-center gap-2"
              >
                Start Your Journey <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#how-it-works"
                className="btn-outline text-lg px-8 py-3"
              >
                Learn More
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white mb-4">
              How PathOS Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We go beyond simple quizzes. PathOS builds a complete picture of who you are
              through behavioral analysis and AI-powered insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card-hover text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary-600 dark:text-primary-400">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-3xl p-12 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Ready to Discover Your Path?
            </h2>
            <p className="text-lg text-white/90 mb-8 max-w-xl mx-auto">
              Take our 10-minute assessment and get personalized career recommendations
              backed by behavioral science.
            </p>
            <Link
              href="/assessment"
              className="inline-flex items-center gap-2 bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Start Free Assessment <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-primary-500 to-secondary-500 rounded" />
            <span className="font-display font-bold dark:text-white">PathOS</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            © 2024 PathOS. Helping you find your path.
          </p>
        </div>
      </footer>
    </main>
  );
}
