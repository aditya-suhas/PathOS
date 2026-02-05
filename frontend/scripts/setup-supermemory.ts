/**
 * Supermemory Setup Script for PathOS
 * Run this once to configure your Supermemory settings
 *
 * Usage: npm run setup:supermemory
 *
 * Prerequisites:
 * 1. Get your API key from https://console.supermemory.ai
 * 2. Set SUPERMEMORY_API_KEY in your .env.local file
 */

import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env.local
config({ path: resolve(process.cwd(), '.env.local') });

async function setupSupermemory() {
  const apiKey = process.env.SUPERMEMORY_API_KEY;

  if (!apiKey) {
    console.error('❌ SUPERMEMORY_API_KEY not found in environment variables');
    console.log('\nTo fix this:');
    console.log('1. Get your API key from https://console.supermemory.ai');
    console.log('2. Add it to your .env.local file:');
    console.log('   SUPERMEMORY_API_KEY=sm_your_key_here\n');
    process.exit(1);
  }

  console.log('🚀 Configuring Supermemory for PathOS...\n');

  const filterPrompt = `
This is PathOS, a career guidance application that helps users discover their ideal career paths.

containerTag format: userId (individual user IDs)

We store:
- User behavioral data from connected services (YouTube watch history categories, Spotify listening patterns, etc.)
- Assessment quiz responses and microtask results (personality traits, skills, interests)
- Career exploration history (viewed careers, simulations completed)
- Roadmap progress and milestone completions
- User-AI conversations about career guidance
- Mentor interactions and feedback

Purpose:
- Build comprehensive user profiles to understand interests, skills, and career preferences
- Provide personalized career recommendations based on behavioral patterns
- Update roadmaps in real-time based on changing interests
- Remember user context across sessions for continuity

Important: Extract career-relevant insights like:
- Technical vs creative tendencies
- Leadership potential
- Learning style preferences
- Industry interests
- Skill gaps and growth areas
`.trim();

  try {
    const response = await fetch('https://api.supermemory.ai/v3/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-supermemory-api-key': apiKey,
      },
      body: JSON.stringify({
        shouldLLMFilter: true,
        filterPrompt,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    const result = await response.json();
    console.log('✅ Supermemory configured successfully!\n');
    console.log('Settings applied:');
    console.log('- LLM filtering: enabled');
    console.log('- Filter prompt: configured for PathOS career guidance\n');
    console.log('Response:', JSON.stringify(result, null, 2));

  } catch (error) {
    console.error('❌ Failed to configure Supermemory:', error);
    process.exit(1);
  }
}

setupSupermemory();
