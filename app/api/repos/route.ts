import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { createGitHubClient } from '@/lib/github';
import { getRepos } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();

  if (!session.isLoggedIn || !session.accessToken || !session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const githubClient = createGitHubClient(session.accessToken);
    const githubRepos = await githubClient.getRepos();

    // Get cached flow scores from DB
    const cachedRepos = getRepos(session.userId);
    const flowScoreMap = new Map(
      cachedRepos.map(r => [r.repo_full_name, { flowScore: r.flow_score, lastSync: r.last_synced }])
    );

    const repos = githubRepos.slice(0, 50).map(repo => ({
      fullName: repo.full_name,
      description: repo.description,
      updatedAt: repo.updated_at,
      flowScore: flowScoreMap.get(repo.full_name)?.flowScore || null,
      lastSync: flowScoreMap.get(repo.full_name)?.lastSync || null,
    }));

    return NextResponse.json({ repos });
  } catch (error) {
    console.error('Repos fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch repositories' },
      { status: 500 }
    );
  }
}
