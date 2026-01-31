import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { createGitHubClient } from '@/lib/github';
import { calculateFlowScore } from '@/lib/ai';
import { upsertRepo } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();

  if (!session.isLoggedIn || !session.accessToken || !session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const repo = searchParams.get('repo');

  if (!repo) {
    return NextResponse.json({ error: 'repo query parameter is required' }, { status: 400 });
  }

  try {
    const [owner, repoName] = repo.split('/');
    const githubClient = createGitHubClient(session.accessToken);

    // Fetch branches
    const branches = await githubClient.getBranches(owner, repoName);

    // Calculate stale branches (older than 30 days)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const staleBranches = branches
      .filter(b => new Date(b.commit.commit.author.date) < thirtyDaysAgo)
      .map(b => ({
        name: b.name,
        daysSinceUpdate: Math.floor(
          (now.getTime() - new Date(b.commit.commit.author.date).getTime()) / (24 * 60 * 60 * 1000)
        ),
      }));

    // Fetch PRs
    const openPRs = await githubClient.getPullRequests(owner, repoName, 'open');
    const closedPRs = await githubClient.getPullRequests(owner, repoName, 'closed');

    // Calculate PR ages
    const openPRsWithAge = openPRs.map(pr => ({
      number: pr.number,
      title: pr.title,
      ageInDays: Math.floor(
        (now.getTime() - new Date(pr.created_at).getTime()) / (24 * 60 * 60 * 1000)
      ),
    }));

    const avgPRAge =
      openPRsWithAge.length > 0
        ? openPRsWithAge.reduce((sum, pr) => sum + pr.ageInDays, 0) / openPRsWithAge.length
        : 0;

    // Calculate merge frequency
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const mergesLast7Days = closedPRs.filter(
      pr => pr.updated_at && new Date(pr.updated_at) > sevenDaysAgo
    ).length;

    const mergesLast30Days = closedPRs.filter(
      pr => pr.updated_at && new Date(pr.updated_at) > thirtyDaysAgo
    ).length;

    // Calculate flow score
    const flowScoreResult = calculateFlowScore({
      staleBranchCount: staleBranches.length,
      openPRCount: openPRs.length,
      avgPRAge,
      mergesLastWeek: mergesLast7Days,
      mergesLastMonth: mergesLast30Days,
    });

    // Save to database
    upsertRepo({
      user_id: session.userId,
      repo_full_name: repo,
      flow_score: flowScoreResult.flowScore,
    });

    return NextResponse.json({
      flowScore: flowScoreResult.flowScore,
      metrics: {
        staleBranches,
        openPRs: openPRsWithAge,
        mergeFrequency: {
          last7Days: mergesLast7Days,
          last30Days: mergesLast30Days,
        },
        averagePRAge: Math.round(avgPRAge * 10) / 10,
      },
      scoreBreakdown: flowScoreResult.breakdown,
      recommendation: flowScoreResult.recommendation,
    });
  } catch (error) {
    console.error('Flow health error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate flow health' },
      { status: 500 }
    );
  }
}
