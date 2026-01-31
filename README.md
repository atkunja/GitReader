# 🎮 BranchFlow - AI-Powered Git Workflow Automator

> **Built for the "Branch and Flow" Hackathon**
> Branch = Git Structure • Flow = Developer Velocity

BranchFlow supercharges your Git workflow with AI-powered tools that generate clean branch names, professional PR descriptions, and real-time flow health analytics.

---

## ✨ Features

### 🌿 AI Branch Name Generator
- Input an issue title or recent commits
- Get 3 git-flow compliant branch name suggestions
- Ranked by clarity and convention adherence
- One-click copy to clipboard

### 📝 PR Description Generator
- Automatically analyzes commits and file changes
- Generates professional, reviewer-friendly descriptions
- Includes summary, key changes, testing notes, and checklist
- Copy-paste ready for GitHub

### 📊 Flow Health Dashboard
- Real-time repository health metrics
- Flow Score (0-100) based on:
  - Branch freshness (stale branch detection)
  - PR velocity (average PR age)
  - Merge activity (weekly/monthly trends)
- Visual breakdown of score components
- "LEVEL UP" animation for high scores

### 🎨 Retro Arcade UI
- Pixel-perfect retro gaming aesthetic
- Smooth animations and transitions
- Scanline effects and glow text
- Responsive design

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- GitHub account
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd branchflow
```

2. **Install dependencies**
```bash
npm install
```

3. **Initialize database**
```bash
npm run db:init
```

4. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# GitHub OAuth (create at https://github.com/settings/developers)
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/callback

# Groq API Key (get at https://console.groq.com)
GROQ_API_KEY=your_groq_api_key

# Session Secret (generate: openssl rand -base64 32)
SESSION_SECRET=your_super_secret_key_min_32_chars

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. **Create GitHub OAuth App**
   - Go to [GitHub Developer Settings](https://github.com/settings/developers)
   - Click "New OAuth App"
   - Fill in:
     - **Application name**: BranchFlow (or your choice)
     - **Homepage URL**: `http://localhost:3000`
     - **Authorization callback URL**: `http://localhost:3000/api/auth/callback`
   - Copy Client ID and Client Secret to `.env`

6. **Run the development server**
```bash
npm run dev
```

7. **Open the app**
Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📦 Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite (better-sqlite3)
- **Auth**: GitHub OAuth + iron-session
- **AI**: Groq (LLaMA 3.3 70B)
- **GitHub API**: Octokit

---

## 🏗️ Project Structure

```
branchflow/
├── app/
│   ├── api/
│   │   ├── auth/              # GitHub OAuth routes
│   │   ├── branch-suggest/    # Branch name generation
│   │   ├── pr-description/    # PR description generation
│   │   ├── flow-health/       # Flow metrics calculation
│   │   └── repos/             # Repository listing
│   ├── dashboard/             # Main dashboard
│   ├── branch-generator/      # Branch name tool
│   ├── pr-generator/          # PR description tool
│   ├── flow-health/           # Analytics dashboard
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Landing page
│   └── globals.css            # Retro theme styles
├── components/
│   ├── ui/
│   │   ├── PixelButton.tsx
│   │   ├── ArcadeCard.tsx
│   │   ├── FlowScoreGauge.tsx
│   │   └── LevelUpAnimation.tsx
│   └── NavBar.tsx
├── lib/
│   ├── auth.ts                # Session management
│   ├── db.ts                  # Database operations
│   ├── github.ts              # GitHub API wrapper
│   └── ai.ts                  # Groq AI client
├── scripts/
│   └── init-db.js             # Database initialization
└── package.json
```

---

## 🎯 Usage Guide

### 1. Generate Branch Names
1. Navigate to **Branch Generator**
2. Enter an issue title (e.g., "Add OAuth authentication")
3. Optionally add recent commit messages
4. Click **Generate**
5. Copy your preferred branch name

### 2. Create PR Descriptions
1. Navigate to **PR Generator**
2. Select a repository
3. Enter base branch (e.g., `main`)
4. Enter your feature branch (e.g., `feature/oauth-auth`)
5. Click **Generate**
6. Copy and paste into GitHub PR

### 3. Check Flow Health
1. Navigate to **Flow Health**
2. Select a repository
3. Click **Analyze**
4. View your Flow Score and metrics
5. Address stale branches and slow PRs

---

## 🔧 Configuration

### Customizing Flow Score Calculation

Edit `lib/ai.ts` → `calculateFlowScore()`:

```typescript
// Current scoring:
// - Branch Freshness: 25 points (deduct 5 per stale branch)
// - PR Velocity: 35 points (deduct 3 per day of avg PR age)
// - Merge Activity: 40 points (based on weekly/monthly merges)
```

### Changing AI Model

Edit `lib/ai.ts`:

```typescript
// Change from Groq to OpenAI:
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Update model in generateBranchNames() and generatePRDescription()
model: 'gpt-4o-mini',
```

---

## 🚢 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repo
   - Add environment variables (all from `.env`)
   - Deploy

3. **Update GitHub OAuth**
   - Change callback URL to: `https://your-app.vercel.app/api/auth/callback`
   - Update `GITHUB_CALLBACK_URL` and `NEXT_PUBLIC_APP_URL` in Vercel env vars

4. **Initialize Production Database**
   - SSH into Vercel deployment or use local DB
   - For persistent storage, consider upgrading to PostgreSQL or Turso

---

## 🎤 Demo Script (90 seconds)

### [0-15s] Hook
"How many times have you typed 'fix-stuff' as a branch name? We built BranchFlow to make Git fun again."

### [15-30s] Problem
"Developers lose flow on:
- Inconsistent branch naming
- Writing PR descriptions
- Not knowing their team's velocity"

### [30-60s] Demo
1. **Branch Generator**: "Watch—I paste 'Add OAuth'—instant professional branch names."
2. **PR Generator**: "Generate PR—analyzes commits, writes docs. Copy, paste, done."
3. **Flow Health**: "Flow Score shows repo health. Merge a PR? LEVEL UP!"

### [60-75s] Theme
"Branch and Flow. Branches = code structure. Flow = team velocity. AI makes both better."

### [75-90s] Close
"BranchFlow is live. Connect GitHub, generate names, see your flow score. Built in 24 hours, ready today."

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] GitHub OAuth login works
- [ ] Branch name generation returns 3 suggestions
- [ ] PR description includes all sections
- [ ] Flow score calculates correctly
- [ ] Stale branches detected (>30 days)
- [ ] Level up animation triggers for score ≥70
- [ ] Copy to clipboard works
- [ ] UI is responsive on mobile

### Test Repos
Create test repos with:
- Old branches (to trigger stale detection)
- Open PRs (to test velocity metrics)
- Recent merges (to test activity scoring)

---

## 🛠️ Troubleshooting

### "Database not found"
```bash
npm run db:init
```

### "GitHub OAuth failed"
- Verify Client ID/Secret in `.env`
- Check callback URL matches GitHub app settings
- Ensure `http://` not `https://` for localhost

### "Groq API error"
- Verify API key is valid
- Check rate limits at [console.groq.com](https://console.groq.com)
- Try switching to OpenAI if needed

### "No repositories showing"
- Ensure GitHub OAuth scope includes `repo`
- Check user has repository access
- Verify GitHub token is valid

---

## 📈 Future Enhancements

- [ ] GitHub CLI integration (`gh branchflow`)
- [ ] VS Code extension
- [ ] Slack notifications for flow score changes
- [ ] Team leaderboards
- [ ] Custom flow score weighting
- [ ] Historical flow score trends
- [ ] Auto-cleanup stale branches
- [ ] PR review time predictions

---

## 📄 License

MIT License - Built with 💜 for the Branch and Flow Hackathon

---

## 🙏 Acknowledgments

- **Groq** for blazing-fast AI inference
- **GitHub** for the amazing API
- **Vercel** for seamless deployment
- **Retro gaming** for UI inspiration

---

**Ready to level up your Git game? Let's flow! 🎮**
