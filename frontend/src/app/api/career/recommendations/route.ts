import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfileWithContext, buildAIContext } from '@/lib/supermemory/client';

// Force dynamic rendering since we use session/headers
export const dynamic = 'force-dynamic';

// Schema for career recommendations
const CareerRecommendationSchema = z.object({
  recommendations: z.array(z.object({
    title: z.string().describe('Career title'),
    category: z.enum(['tech', 'business', 'creative', 'science', 'people']).describe('Career category for diversity'),
    matchPercentage: z.number().min(0).max(100).describe('Match percentage based on user profile'),
    description: z.string().describe('Why this career is a good match'),
    keyTraits: z.array(z.string()).describe('User traits that align with this career'),
    nextSteps: z.array(z.string()).describe('Immediate actionable steps'),
    timelineEstimate: z.string().describe('Estimated time to enter this career'),
    relatedCareers: z.array(z.string()).describe('Similar careers to explore'),
  })).min(3).max(5),
  insights: z.object({
    strengths: z.array(z.string()).describe('Key strengths identified from user data'),
    growthAreas: z.array(z.string()).describe('Areas for development'),
    interestClusters: z.array(z.string()).describe('Main interest clusters identified'),
  }),
  confidence: z.number().min(0).max(100).describe('Confidence in recommendations based on data quality'),
  dataSourcesSummary: z.string().describe('Summary of what data was used for these recommendations'),
});

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get comprehensive user profile with career-related search
    let userContext = '';
    try {
      const profileData = await getUserProfileWithContext(
        userId,
        'career interests skills strengths preferences goals'
      );
      userContext = buildAIContext(profileData);
    } catch (error) {
      console.error('Failed to get user profile:', error);
    }

    if (!userContext || userContext.trim().length < 50) {
      return Response.json({
        recommendations: [],
        insights: {
          strengths: [],
          growthAreas: [],
          interestClusters: [],
        },
        confidence: 0,
        dataSourcesSummary: 'Not enough data yet. Complete the assessment and connect your accounts for personalized recommendations.',
        needsMoreData: true,
      });
    }

    // Generate personalized recommendations using AI
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: CareerRecommendationSchema,
      prompt: `Based on the following user profile and behavioral data, generate personalized career recommendations.

## User Profile Data
${userContext}

## Instructions
1. Analyze the user's traits, interests, and behavioral patterns
2. Match them to suitable careers considering:
   - Alignment with demonstrated interests (from YouTube, Spotify, etc.)
   - Personality traits from assessments
   - Skills and learning preferences
   - Recent career exploration activity
3. Provide actionable next steps for each recommendation
4. Be specific about why each career matches
5. Consider both traditional and emerging career paths
6. Factor in any expressed preferences or constraints

## CRITICAL: Career Diversity Requirements
- You MUST include careers from DIFFERENT categories to show the user diverse possibilities
- Categories: tech (engineering, data science, ML), business (strategy, product, consulting), creative (design, content, arts), science (research, analysis), people (HR, coaching, leadership)
- If the user shows BOTH analytical AND creative traits, include careers from BOTH tech/science AND creative categories
- Do NOT recommend multiple careers that are essentially the same role with different names
- Show CONTRASTING paths - for example, if user is both analytical and creative, show both "AI/ML Engineer" AND "Product Designer" as valid options
- Ensure at least 3 different categories are represented in your recommendations

## Example Career Categories:
- Tech: AI/ML Engineer, Software Engineer, DevOps Engineer, Cybersecurity Analyst, Cloud Architect
- Business: Strategy Consultant, Product Manager, Business Analyst, Management Consultant, Operations Manager
- Creative: Product Designer, UX Researcher, Content Strategist, Brand Designer, Creative Director
- Science: Data Scientist, Research Scientist, Quantitative Analyst, Bioinformatics Specialist
- People: HR Manager, Executive Coach, Talent Acquisition Lead, Learning & Development Manager, Team Lead

Generate 3-5 career recommendations ranked by match percentage, along with insights about the user's profile.`,
    });

    return Response.json(object);

  } catch (error) {
    console.error('Career recommendations error:', error);
    return Response.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}
