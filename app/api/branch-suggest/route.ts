import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { generateBranchNames } from '@/lib/ai';
import { saveBranchSuggestion } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await getSession();

  if (!session.isLoggedIn || !session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { issueTitle, recentCommits = [] } = body;

    if (!issueTitle || typeof issueTitle !== 'string') {
      return NextResponse.json(
        { error: 'issueTitle is required and must be a string' },
        { status: 400 }
      );
    }

    // Generate branch names using AI
    const result = await generateBranchNames(issueTitle, recentCommits);

    // Save to database
    saveBranchSuggestion({
      user_id: session.userId,
      input_text: issueTitle,
      suggestions: JSON.stringify(result.suggestions),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Branch suggest error:', error);
    return NextResponse.json(
      { error: 'Failed to generate branch names' },
      { status: 500 }
    );
  }
}
