'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from '@/components/NavBar';
import ArcadeCard from '@/components/ui/ArcadeCard';
import PixelButton from '@/components/ui/PixelButton';

interface Repo {
  fullName: string;
  description: string | null;
}

export default function PRGeneratorPage() {
  const router = useRouter();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [baseBranch, setBaseBranch] = useState('main');
  const [headBranch, setHeadBranch] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prDescription, setPrDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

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

  const handleGenerate = async () => {
    if (!selectedRepo || !baseBranch || !headBranch) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setPrTitle('');
    setPrDescription('');

    try {
      const response = await fetch('/api/pr-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoFullName: selectedRepo,
          baseBranch,
          headBranch,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PR description');
      }

      const data = await response.json();
      setPrTitle(data.title || 'Pull Request');
      setPrDescription(data.description || '');
    } catch (err) {
      setError('Failed to generate PR description. Make sure the branches exist and you have access.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = () => {
    const fullText = `${prTitle}\n\n${prDescription}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <NavBar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold glow-text text-arcade-cyan mb-2">
              📝 PR DESCRIPTION GENERATOR
            </h1>
            <p className="text-arcade-yellow">
              Auto-generate professional PR descriptions from your commits
            </p>
          </div>

          <ArcadeCard title="Configuration" className="mb-6">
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
                        {repo.description ? ` - ${repo.description}` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-arcade-cyan font-bold mb-2 text-sm">
                    Base Branch *
                  </label>
                  <input
                    type="text"
                    value={baseBranch}
                    onChange={e => setBaseBranch(e.target.value)}
                    placeholder="main"
                    className="w-full px-4 py-3 bg-arcade-darker border-2 border-arcade-purple text-arcade-cyan rounded focus:outline-none focus:border-arcade-cyan transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-arcade-cyan font-bold mb-2 text-sm">
                    Head Branch (Your Feature) *
                  </label>
                  <input
                    type="text"
                    value={headBranch}
                    onChange={e => setHeadBranch(e.target.value)}
                    placeholder="feature/your-branch"
                    className="w-full px-4 py-3 bg-arcade-darker border-2 border-arcade-purple text-arcade-cyan rounded focus:outline-none focus:border-arcade-cyan transition-colors"
                  />
                </div>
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
                {loading ? '⚡ GENERATING...' : '🚀 GENERATE PR DESCRIPTION'}
              </PixelButton>
            </div>
          </ArcadeCard>

          {prDescription && (
            <ArcadeCard title="Generated PR" glow>
              <div className="space-y-4">
                <div>
                  <label className="block text-arcade-yellow font-bold mb-2 text-sm">
                    TITLE
                  </label>
                  <div className="bg-arcade-darker border-2 border-arcade-cyan p-4 rounded">
                    <code className="text-arcade-green">{prTitle}</code>
                  </div>
                </div>

                <div>
                  <label className="block text-arcade-yellow font-bold mb-2 text-sm">
                    DESCRIPTION
                  </label>
                  <div className="bg-arcade-darker border-2 border-arcade-cyan p-4 rounded">
                    <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">
                      {prDescription}
                    </pre>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <PixelButton
                    onClick={handleCopyAll}
                    variant="primary"
                    className="flex-1"
                  >
                    {copied ? '✓ COPIED TO CLIPBOARD' : '📋 COPY ALL'}
                  </PixelButton>
                </div>

                <div className="text-xs text-gray-400 mt-4 p-3 bg-arcade-darker rounded border border-arcade-purple">
                  💡 Tip: Paste this directly into your GitHub PR description field
                </div>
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
