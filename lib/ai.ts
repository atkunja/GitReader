import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export interface BranchSuggestion {
  name: string;
  score: number;
  reasoning: string;
}

export interface BranchSuggestionsResult {
  suggestions: BranchSuggestion[];
}

export async function generateBranchNames(
  issueTitle: string,
  recentCommits: string[] = []
): Promise<BranchSuggestionsResult> {
  const prompt = `You are a Git branch naming expert. Generate 3 clean, professional branch names based on the input.

Rules:
- Use git-flow conventions: feature/, fix/, chore/, docs/, refactor/
- Lowercase only, hyphen-separated
- Max 50 characters
- No special characters except hyphens
- Be specific but concise

Input:
Issue Title: ${issueTitle}
Recent Commits: ${recentCommits.join(', ') || 'None'}

Output format (JSON only, no markdown):
{
  "suggestions": [
    {"name": "feature/...", "score": 95, "reasoning": "..."},
    {"name": "fix/...", "score": 85, "reasoning": "..."},
    {"name": "chore/...", "score": 75, "reasoning": "..."}
  ]
}

Generate now:`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 1000,
  });

  const content = completion.choices[0]?.message?.content || '{}';

  // Clean markdown code blocks if present
  const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(cleanContent);
  } catch (error) {
    console.error('Failed to parse AI response:', cleanContent);
    // Fallback suggestions
    return {
      suggestions: [
        {
          name: 'feature/' + issueTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
          score: 80,
          reasoning: 'Auto-generated from issue title',
        },
        {
          name: 'fix/' + issueTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
          score: 70,
          reasoning: 'Alternative fix scope',
        },
        {
          name: 'chore/' + issueTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
          score: 60,
          reasoning: 'Alternative chore scope',
        },
      ],
    };
  }
}

export async function generatePRDescription(
  baseBranch: string,
  headBranch: string,
  commits: Array<{ message: string; sha: string }>,
  filesChanged: string[]
): Promise<string> {
  const commitMessages = commits.map(c => c.message).join('\n- ');
  const fileList = filesChanged.join('\n- ');

  const prompt = `You are a senior software engineer writing a pull request description.

Input:
- Base branch: ${baseBranch}
- Feature branch: ${headBranch}
- Commit messages:
  - ${commitMessages}
- Files changed:
  - ${fileList}

Generate a professional, clear PR description in GitHub markdown format:

## Summary
[One paragraph explaining what this PR does and why]

## Key Changes
- [Bullet point 1]
- [Bullet point 2]
- [Bullet point 3]

## Why This Matters
[Brief explanation of business/technical value]

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing performed
- [ ] Edge cases considered

## Reviewer Notes
[Any specific areas to focus on during review]

Keep it concise but complete. Use professional technical language. Generate ONLY the markdown description, no extra commentary.`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 2000,
  });

  return completion.choices[0]?.message?.content || '## Summary\n\nNo description available.';
}

export interface FlowScoreResult {
  flowScore: number;
  breakdown: {
    branchFreshness: number;
    prVelocity: number;
    mergeActivity: number;
  };
  recommendation: string;
}

export function calculateFlowScore(metrics: {
  staleBranchCount: number;
  openPRCount: number;
  avgPRAge: number;
  mergesLastWeek: number;
  mergesLastMonth: number;
}): FlowScoreResult {
  // Branch freshness (max 25 points)
  let branchFreshness = 25 - (metrics.staleBranchCount * 5);
  branchFreshness = Math.max(0, Math.min(25, branchFreshness));

  // PR velocity (max 35 points)
  let prVelocity = 35 - (metrics.avgPRAge * 3);
  prVelocity = Math.max(0, Math.min(35, prVelocity));

  // Merge activity (max 40 points)
  const weeklyScore = Math.min(20, metrics.mergesLastWeek * 4);
  const monthlyScore = Math.min(20, metrics.mergesLastMonth * 1);
  const mergeActivity = weeklyScore + monthlyScore;

  const flowScore = Math.round(branchFreshness + prVelocity + mergeActivity);

  let recommendation = 'Great job! Keep up the momentum.';
  if (flowScore < 50) {
    recommendation = 'Consider cleaning up stale branches and merging open PRs.';
  } else if (flowScore < 70) {
    recommendation = 'Good progress! Focus on reducing PR review time.';
  }

  return {
    flowScore,
    breakdown: {
      branchFreshness: Math.round(branchFreshness),
      prVelocity: Math.round(prVelocity),
      mergeActivity: Math.round(mergeActivity),
    },
    recommendation,
  };
}
