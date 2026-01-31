import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import NavBar from '@/components/NavBar';
import Link from 'next/link';
import ArcadeCard from '@/components/ui/ArcadeCard';
import PixelButton from '@/components/ui/PixelButton';

export default async function DashboardPage() {
  const session = await getSession();

  if (!session.isLoggedIn) {
    redirect('/');
  }

  return (
    <div className="min-h-screen">
      <NavBar username={session.username} avatarUrl={session.avatarUrl} />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold glow-text text-arcade-cyan mb-4">
              WELCOME, {session.username?.toUpperCase()}!
            </h1>
            <p className="text-xl text-arcade-yellow">
              Ready to level up your Git workflow?
            </p>
          </div>

          {/* Main Action Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Link href="/branch-generator">
              <ArcadeCard title="🌿 Branch Generator" className="cursor-pointer hover:scale-105 transition-transform h-full">
                <p className="text-gray-300 mb-4 text-sm">
                  Generate clean, conventional branch names from issue titles or commit messages.
                </p>
                <div className="text-arcade-green text-xs font-bold">
                  → GENERATE BRANCHES
                </div>
              </ArcadeCard>
            </Link>

            <Link href="/pr-generator">
              <ArcadeCard title="📝 PR Generator" className="cursor-pointer hover:scale-105 transition-transform h-full">
                <p className="text-gray-300 mb-4 text-sm">
                  Auto-create professional PR descriptions from your commits and diffs.
                </p>
                <div className="text-arcade-green text-xs font-bold">
                  → GENERATE PR DOCS
                </div>
              </ArcadeCard>
            </Link>

            <Link href="/flow-health">
              <ArcadeCard title="📊 Flow Health" className="cursor-pointer hover:scale-105 transition-transform h-full">
                <p className="text-gray-300 mb-4 text-sm">
                  View repository health metrics and your team's flow score.
                </p>
                <div className="text-arcade-green text-xs font-bold">
                  → CHECK FLOW SCORE
                </div>
              </ArcadeCard>
            </Link>
          </div>

          {/* Quick Stats */}
          <ArcadeCard title="🎮 Quick Start Guide" glow>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <span className="text-arcade-yellow font-bold">1.</span>
                <div>
                  <span className="text-arcade-cyan font-bold">Generate a Branch Name:</span>
                  <span className="text-gray-300 ml-2">
                    Enter an issue title and get 3 AI-powered suggestions
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-arcade-yellow font-bold">2.</span>
                <div>
                  <span className="text-arcade-cyan font-bold">Create a PR Description:</span>
                  <span className="text-gray-300 ml-2">
                    Select a repo and branch, let AI write the perfect description
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-arcade-yellow font-bold">3.</span>
                <div>
                  <span className="text-arcade-cyan font-bold">Monitor Flow Health:</span>
                  <span className="text-gray-300 ml-2">
                    Check your repo's flow score and identify bottlenecks
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-arcade-purple">
              <Link href="/branch-generator">
                <PixelButton variant="success">
                  🚀 Get Started
                </PixelButton>
              </Link>
            </div>
          </ArcadeCard>

          {/* Footer Info */}
          <div className="mt-12 text-center">
            <div className="text-xs text-gray-400 space-y-1">
              <p>Built for the "Branch and Flow" Hackathon</p>
              <p className="text-arcade-purple">
                Branch = Git Structure • Flow = Developer Velocity
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
