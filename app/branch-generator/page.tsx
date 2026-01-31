'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from '@/components/NavBar';
import ArcadeCard from '@/components/ui/ArcadeCard';
import PixelButton from '@/components/ui/PixelButton';

interface Suggestion {
  name: string;
  score: number;
  reasoning: string;
}

export default function BranchGeneratorPage() {
  const router = useRouter();
  const [issueTitle, setIssueTitle] = useState('');
  const [recentCommits, setRecentCommits] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!issueTitle.trim()) {
      setError('Please enter an issue title or description');
      return;
    }

    setLoading(true);
    setError('');
    setSuggestions([]);

    try {
      const commits = recentCommits
        .split('\n')
        .map(c => c.trim())
        .filter(c => c.length > 0);

      const response = await fetch('/api/branch-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueTitle,
          recentCommits: commits,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate suggestions');
      }

      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (err) {
      setError('Failed to generate branch names. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (branchName: string) => {
    navigator.clipboard.writeText(branchName);
    setCopied(branchName);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen">
      <NavBar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold glow-text text-arcade-cyan mb-2">
              🌿 BRANCH NAME GENERATOR
            </h1>
            <p className="text-arcade-yellow">
              AI-powered git-flow compliant branch names
            </p>
          </div>

          <ArcadeCard title="Input" className="mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-arcade-cyan font-bold mb-2 text-sm">
                  Issue Title or Description *
                </label>
                <input
                  type="text"
                  value={issueTitle}
                  onChange={e => setIssueTitle(e.target.value)}
                  placeholder="e.g., Add user authentication with OAuth"
                  className="w-full px-4 py-3 bg-arcade-darker border-2 border-arcade-purple text-arcade-cyan rounded focus:outline-none focus:border-arcade-cyan transition-colors"
                />
              </div>

              <div>
                <label className="block text-arcade-cyan font-bold mb-2 text-sm">
                  Recent Commits (optional, one per line)
                </label>
                <textarea
                  value={recentCommits}
                  onChange={e => setRecentCommits(e.target.value)}
                  placeholder="e.g.,&#10;Updated login page&#10;Fixed auth bug"
                  rows={3}
                  className="w-full px-4 py-3 bg-arcade-darker border-2 border-arcade-purple text-arcade-cyan rounded focus:outline-none focus:border-arcade-cyan transition-colors font-mono text-sm"
                />
              </div>

              {error && (
                <div className="text-arcade-pink text-sm bg-arcade-darker border-2 border-arcade-pink p-3 rounded">
                  {error}
                </div>
              )}

              <PixelButton
                onClick={handleGenerate}
                disabled={loading}
                variant="success"
                className="w-full"
              >
                {loading ? '⚡ GENERATING...' : '🚀 GENERATE BRANCH NAMES'}
              </PixelButton>
            </div>
          </ArcadeCard>

          {suggestions.length > 0 && (
            <ArcadeCard title="Suggestions" glow>
              <div className="space-y-4">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="bg-arcade-darker border-2 border-arcade-cyan p-4 rounded hover:border-arcade-green transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl font-bold text-arcade-yellow">
                            #{index + 1}
                          </span>
                          <code className="text-arcade-green font-mono text-lg">
                            {suggestion.name}
                          </code>
                        </div>
                        <div className="mt-2 text-sm text-gray-300">
                          {suggestion.reasoning}
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <div className="text-arcade-purple font-bold text-sm">
                          Score: {suggestion.score}
                        </div>
                        <PixelButton
                          onClick={() => handleCopy(suggestion.name)}
                          variant="primary"
                          className="text-xs px-4 py-2"
                        >
                          {copied === suggestion.name ? '✓ COPIED' : '📋 COPY'}
                        </PixelButton>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ArcadeCard>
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
