import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserProfileWithContext, searchUserMemories } from '@/lib/supermemory/client';

// Force dynamic rendering since we use session/headers
export const dynamic = 'force-dynamic';

/**
 * GET /api/supermemory/profile
 * Get user profile with optional context search
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get('q') || undefined;

    const profileData = await getUserProfileWithContext(userId, query);

    return Response.json({
      profile: profileData.profile,
      searchResults: profileData.searchResults,
      userId,
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    return Response.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/supermemory/profile/search
 * Search user memories with filters
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { query, limit = 10 } = await req.json();

    if (!query) {
      return Response.json({ error: 'Query is required' }, { status: 400 });
    }

    const results = await searchUserMemories(userId, query, limit);

    return Response.json({
      results: results.results,
      query,
    });

  } catch (error) {
    console.error('Memory search error:', error);
    return Response.json(
      { error: 'Failed to search memories' },
      { status: 500 }
    );
  }
}
