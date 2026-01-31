import Link from 'next/link';
import PixelButton from '@/components/ui/PixelButton';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-4xl">
        {/* Logo/Title */}
        <div className="mb-8">
          <h1 className="text-6xl md:text-8xl font-bold glow-text text-arcade-cyan mb-4 tracking-tight">
            🎮 BRANCHFLOW
          </h1>
          <div className="text-xl md:text-2xl text-arcade-purple font-bold tracking-wide">
            AI-POWERED GIT WORKFLOW AUTOMATOR
          </div>
        </div>

        {/* Tagline */}
        <div className="my-12 space-y-4">
          <p className="text-2xl text-arcade-yellow glow-text">
            Stop wasting time on branch names and PR descriptions.
          </p>
          <p className="text-xl text-arcade-green">
            Let AI handle the boring stuff. You focus on shipping code.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 my-12">
          <div className="arcade-card text-center">
            <div className="text-4xl mb-3">🌿</div>
            <h3 className="text-arcade-cyan font-bold mb-2">Smart Branches</h3>
            <p className="text-sm text-gray-300">
              AI-generated, git-flow compliant branch names in seconds
            </p>
          </div>

          <div className="arcade-card text-center">
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-arcade-cyan font-bold mb-2">Auto PR Docs</h3>
            <p className="text-sm text-gray-300">
              Professional PR descriptions from your commits
            </p>
          </div>

          <div className="arcade-card text-center">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-arcade-cyan font-bold mb-2">Flow Score</h3>
            <p className="text-sm text-gray-300">
              Track your team's velocity and repo health
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="my-12">
          <Link href="/api/auth/github">
            <PixelButton variant="success" className="text-lg px-12 py-4">
              🚀 Connect GitHub & Start
            </PixelButton>
          </Link>
          <p className="text-xs text-gray-400 mt-4">
            No credit card required. Just your GitHub account.
          </p>
        </div>

        {/* Theme callout */}
        <div className="mt-16 p-6 border-2 border-arcade-pink rounded-lg bg-arcade-darker/50">
          <p className="text-sm text-arcade-pink font-bold mb-2">
            🎯 BUILT FOR "BRANCH AND FLOW" HACKATHON
          </p>
          <p className="text-xs text-gray-300">
            Branch = Git structure • Flow = Developer velocity
          </p>
        </div>
      </div>
    </div>
  );
}
