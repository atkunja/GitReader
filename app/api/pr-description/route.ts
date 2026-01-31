import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { createGitHubClient } from '@/lib/github';
import { generatePRDescription } from '@/lib/ai';

export async function POST(request: NextRequest) {
  const session = await getSession();

  if (!session.isLoggedIn || !session.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { repoFullName, baseBranch, headBranch, commits, filesChanged } = body;

    if (!repoFullName || !baseBranch || !headBranch) {
      return NextResponse.json(
        { error: 'repoFullName, baseBranch, and headBranch are required' },
        { status: 400 }
      );
    }

    let finalCommits = commits || [];
    let finalFilesChanged = filesChanged || [];

    // If commits or files not provided, fetch from GitHub
    if (!commits || !filesChanged) {
      const [owner, repo] = repoFullName.split('/');
      const githubClient = createGitHubClient(session.accessToken);

      try {
        const comparison = await githubClient.compareCommits(owner, repo, baseBranch, headBranch);

        if (!commits) {
          finalCommits = comparison.commits.map((c: any) => ({
            message: c.commit.message,
            sha: c.sha,
          }));
        }

        if (!filesChanged) {
          finalFilesChanged = comparison.files?.map((f: any) => f.filename) || [];
        }
      } catch (error) {
        console.error('Error fetching comparison:', error);
        // Continue with provided data or empty arrays
      }
    }

    // Generate PR description
    const description = await generatePRDescription(
      baseBranch,
      headBranch,
      finalCommits,
      finalFilesChanged
    );

    // Generate title from first commit or branch name
    let title = 'Pull Request';
    if (finalCommits.length > 0) {
      title = finalCommits[0].message.split('\n')[0];
    } else {
      title = headBranch.replace(/^(feature|fix|chore|docs|refactor)\//, '').replace(/-/g, ' ');
      title = title.charAt(0).toUpperCase() + title.slice(1);
    }

    // Estimate review time (simple heuristic)
    const estimatedMinutes = Math.max(5, Math.min(60, finalFilesChanged.length * 2 + finalCommits.length * 3));

    return NextResponse.json({
      description,
      title,
      estimatedReviewTime: `${estimatedMinutes} minutes`,
    });
  } catch (error) {
    console.error('PR description error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PR description' },
      { status: 500 }
    );
  }
}
