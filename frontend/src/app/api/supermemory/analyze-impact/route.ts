import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfileWithContext, storeIntegrationData } from '@/lib/supermemory/client';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

export const dynamic = 'force-dynamic';

interface ImpactAnalysis {
  newInterests: string[];
  careerImpacts: {
    career: string;
    changePercent: number;
    reason: string;
  }[];
  roadmapSuggestions: string[];
  summary: string;
  totalNewTopics: number;
}

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { integrationData, service } = await request.json();

    if (!integrationData || !service) {
      return NextResponse.json(
        { error: 'Missing required fields: integrationData, service' },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // Step 1: Get the current profile (before storing new data)
    const beforeProfile = await getUserProfileWithContext(userId);
    const beforeContext = [
      ...beforeProfile.profile.static,
      ...beforeProfile.profile.dynamic,
    ].join('\n');

    // Step 2: Store the integration data
    await storeIntegrationData(userId, service, integrationData);

    // Step 3: Get the updated profile (after storing new data)
    const afterProfile = await getUserProfileWithContext(userId);
    const afterContext = [
      ...afterProfile.profile.static,
      ...afterProfile.profile.dynamic,
    ].join('\n');

    // Step 4: Use AI to analyze the impact
    const analysisPrompt = `You are analyzing the impact of new data integration for a career guidance platform called PathOS.

A user just connected their ${service} account. Analyze the difference this makes to their profile.

BEFORE PROFILE:
${beforeContext || 'No profile data yet'}

NEW DATA FROM ${service.toUpperCase()}:
Categories: ${integrationData.categories?.join(', ') || 'None'}
Topics: ${integrationData.topics?.join(', ') || 'None'}
Patterns: ${JSON.stringify(integrationData.patterns || {})}
Summary: ${integrationData.summary || 'No summary'}

AFTER PROFILE:
${afterContext || 'Profile now has initial data'}

Based on this new data, provide an analysis in the following JSON format:
{
  "newInterests": ["interest1", "interest2"], // 3-5 new interests/topics discovered
  "careerImpacts": [
    {"career": "Career Title", "changePercent": 12, "reason": "Brief reason for the boost"}
  ], // 2-4 careers that might be boosted, with percent change (5-20%)
  "roadmapSuggestions": ["suggestion1", "suggestion2"], // 2-3 new things to add to their learning roadmap
  "summary": "One engaging sentence about what we learned about them", // Make it personal and exciting
  "totalNewTopics": 5 // Number of new topics/interests identified
}

Make the response feel personalized and exciting - this is the "wow" moment when users see how their data enhances their experience. Be specific about what career paths are affected and why.

Return ONLY valid JSON, no markdown or explanation.`;

    const { text } = await generateText({
      model: google('gemini-1.5-flash'),
      prompt: analysisPrompt,
      temperature: 0.7,
    });

    // Parse the AI response
    let impact: ImpactAnalysis;
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedText = text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.slice(7);
      }
      if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.slice(3);
      }
      if (cleanedText.endsWith('```')) {
        cleanedText = cleanedText.slice(0, -3);
      }
      impact = JSON.parse(cleanedText.trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', text, parseError);
      // Fallback impact analysis
      impact = {
        newInterests: integrationData.topics?.slice(0, 5) || ['General interests'],
        careerImpacts: [
          {
            career: 'Related Career',
            changePercent: 10,
            reason: `Based on your ${service} activity patterns`,
          },
        ],
        roadmapSuggestions: [
          `Explore resources related to ${integrationData.categories?.[0] || 'your interests'}`,
        ],
        summary: `We found interesting patterns in your ${service} data that help us understand you better!`,
        totalNewTopics: integrationData.topics?.length || 3,
      };
    }

    return NextResponse.json({
      success: true,
      service,
      impact,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error analyzing impact:', error);
    return NextResponse.json(
      { error: 'Failed to analyze data impact' },
      { status: 500 }
    );
  }
}
