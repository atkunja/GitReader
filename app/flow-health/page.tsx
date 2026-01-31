'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from '@/components/NavBar';
import ArcadeCard from '@/components/ui/ArcadeCard';
import PixelButton from '@/components/ui/PixelButton';
import FlowScoreGauge from '@/components/ui/FlowScoreGauge';
import LevelUpAnimation from '@/components/ui/LevelUpAnimation';

interface Repo {
  fullName: string;
  description: string | null;
}

interface FlowData {
  flowScore: number;
  metrics: {
    staleBranches: Array<{ name: string; daysSinceUpdate: number }>;
    openPRs: Array<{ number: number; title: string; ageInDays: number }>;
    mergeFrequency: { last7Days: number; last30Days: number };
    averagePRAge: number;
  };
  scoreBreakdown: {
    branchFreshness: number;
    prVelocity: number;
    mergeActivity: number;
  };
  recommendation: string;
}

export default function FlowHealthPage() {
  const router = useRouter();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [flowData, setFlowData] = useState<FlowData | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [error, setError] = useState('');
  const [showLevelUp, setShowLevelUp] = useState(false);

  useEffect(() => {
    fetchRepos();
  }, []);

  const fetchRepos = async () => {
    try {
      const response = await fetch('/api/repos');
      if (!response.ok) throw new Error('Failed to fetch repos');
      const data = await response.json();
      setRepos(data.repos || []);
    } catch (err) {
      setError('Failed to load repositories');
      console.error(err);
    } finally {
      setLoadingRepos(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedRepo) {
      setError('Please select a repository');
      return;
    }

    setLoading(true);
    setError('');
    setFlowData(null);

    try {
      const response = await fetch(`/api/flow-health?repo=${encodeURIComponent(selectedRepo)}`);

      if (!response.ok) {
        throw new Error('Failed to analyze flow health');
      }

      const data = await response.json();
      setFlowData(data);

      // Trigger level up animation if score is high
      if (data.flowScore >= 70) {
        setShowLevelUp(true);
      }
    } catch (err) {
      setError('Failed to analyze flow health. Make sure you have access to this repository.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <NavBar />
      <LevelUpAnimation trigger={showLevelUp} onComplete={() => setShowLevelUp(false)} />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold glow-text text-arcade-cyan mb-2">
              📊 FLOW HEALTH DASHBOARD
            </h1>
            <p className="text-arcade-yellow">
              Track your repository's velocity and health metrics
            </p>
          </div>

          <ArcadeCard title="Select Repository" className="mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-arcade-cyan font-bold mb-2 text-sm">
                  Repository *
                </label>
                {loadingRepos ? (
                  <div className="text-gray-400 text-sm">Loading repositories...</div>
                ) : (
                  <select
                    value={selectedRepo}
                    onChange={e => setSelectedRepo(e.target.value)}
                    className="w-full px-4 py-3 bg-arcade-darker border-2 border-arcade-purple text-arcade-cyan rounded focus:outline-none focus:border-arcade-cyan transition-colors"
                  >
                    <option value="">Select a repository</option>
                    {repos.map(repo => (
                      <option key={repo.fullName} value={repo.fullName}>
                        {repo.fullName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {error && (
                <div className="text-arcade-pink text-sm bg-arcade-darker border-2 border-arcade-pink p-3 rounded">
                  {error}
                </div>
              )}

              <PixelButton
                onClick={handleAnalyze}
                disabled={loading}
                variant="success"
                className="w-full"
              >
                {loading ? '⚡ ANALYZING...' : '🔍 ANALYZE FLOW HEALTH'}
              </PixelButton>
            </div>
          </ArcadeCard>

          {flowData && (
            <>
              {/* Flow Score */}
              <div className="mb-6 text-center">
                <ArcadeCard glow className="inline-block">
                  <FlowScoreGauge score={flowData.flowScore} size={250} />
                  <div className="mt-4 text-sm text-gray-300 max-w-md">
                    {flowData.recommendation}
                  </div>
                </ArcadeCard>
              </div>

              {/* Score Breakdown */}
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <ArcadeCard title="🌿 Branch Freshness">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-arcade-green mb-2">
                      {flowData.scoreBreakdown.branchFreshness}
                    </div>
                    <div className="text-xs text-gray-400">/ 25 points</div>
                    <div className="mt-4 text-sm text-gray-300">
                      {flowData.metrics.staleBranches.length} stale branches
                    </div>
                  </div>
                </ArcadeCard>

                <ArcadeCard title="⚡ PR Velocity">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-arcade-yellow mb-2">
                      {flowData.scoreBreakdown.prVelocity}
                    </div>
                    <div className="text-xs text-gray-400">/ 35 points</div>
                    <div className="mt-4 text-sm text-gray-300">
                      Avg PR age: {flowData.metrics.averagePRAge} days
                    </div>
                  </div>
                </ArcadeCard>

                <ArcadeCard title="🚀 Merge Activity">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-arcade-cyan mb-2">
                      {flowData.scoreBreakdown.mergeActivity}
                    </div>
                    <div className="text-xs text-gray-400">/ 40 points</div>
                    <div className="mt-4 text-sm text-gray-300">
                      {flowData.metrics.mergeFrequency.last7Days} merges this week
                    </div>
                  </div>
                </ArcadeCard>
              </div>

              {/* Detailed Metrics */}
              <div className="grid md:grid-cols-2 gap-6">
                <ArcadeCard title="🔴 Stale Branches">
                  {flowData.metrics.staleBranches.length === 0 ? (
                    <div className="text-arcade-green text-center py-8">
                      ✓ No stale branches! Great job!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {flowData.metrics.staleBranches.map((branch, idx) => (
                        <div
                          key={idx}
                          className="bg-arcade-darker border border-arcade-pink p-3 rounded text-sm fade-stale"
                        >
                          <code className="text-arcade-pink">{branch.name}</code>
                          <div className="text-xs text-gray-400 mt-1">
                            Inactive for {branch.daysSinceUpdate} days
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ArcadeCard>

                <ArcadeCard title="📋 Open PRs">
                  {flowData.metrics.openPRs.length === 0 ? (
                    <div className="text-arcade-green text-center py-8">
                      ✓ No open PRs! All caught up!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {flowData.metrics.openPRs.map((pr, idx) => (
                        <div
                          key={idx}
                          className="bg-arcade-darker border border-arcade-cyan p-3 rounded text-sm"
                        >
                          <div className="text-arcade-cyan font-bold">
                            #{pr.number}: {pr.title}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Open for {pr.ageInDays} days
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ArcadeCard>
              </div>

              {/* Merge Frequency Chart */}
              <ArcadeCard title="📈 Merge Frequency" className="mt-6">
                <div className="grid grid-cols-2 gap-8 text-center">
                  <div>
                    <div className="text-arcade-green text-5xl font-bold mb-2">
                      {flowData.metrics.mergeFrequency.last7Days}
                    </div>
                    <div className="text-sm text-gray-300">Merges (Last 7 Days)</div>
                  </div>
                  <div>
                    <div className="text-arcade-yellow text-5xl font-bold mb-2">
                      {flowData.metrics.mergeFrequency.last30Days}
                    </div>
                    <div className="text-sm text-gray-300">Merges (Last 30 Days)</div>
                  </div>
                </div>
              </ArcadeCard>
            </>
          )}

          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/dashboard')}
              className="text-arcade-cyan hover:text-arcade-yellow transition-colors text-sm"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
