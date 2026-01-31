# BranchFlow - Complete Hackathon Specification

## Project: AI-Powered Git Branch & PR Workflow Automator

---

## 📋 SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Branch Name  │  │ PR Generator │  │  Flow Dashboard      │  │
│  │  Generator   │  │     Page     │  │  (Analytics)         │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────────────┘  │
└─────────┼──────────────────┼──────────────────┼──────────────────┘
          │                  │                  │
          │ HTTPS            │ HTTPS            │ HTTPS
          │                  │                  │
┌─────────┼──────────────────┼──────────────────┼──────────────────┐
│         ▼                  ▼                  ▼                  │
│                    NEXT.JS API ROUTES                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ /api/branch  │  │ /api/pr-desc │  │  /api/flow-health    │  │
│  │  -suggest    │  │              │  │                      │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────────────┘  │
│         │                  │                  │                  │
│         └──────────┬───────┴──────────────────┘                  │
│                    ▼                                             │
│         ┌──────────────────────┐                                │
│         │   LLM SERVICE        │                                │
│         │   (Groq/OpenAI)      │                                │
│         └──────────────────────┘                                │
│                    │                                             │
│         ┌──────────┴───────────┐                                │
│         ▼                      ▼                                │
│  ┌─────────────┐        ┌─────────────┐                         │
│  │  GitHub API │        │  SQLite DB  │                         │
│  │  (REST)     │        │  (Sessions, │                         │
│  │             │        │   Repos)    │                         │
│  └─────────────┘        └─────────────┘                         │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐       │
│  │          GitHub OAuth Flow                           │       │
│  │  /api/auth/github → GitHub → /api/auth/callback      │       │
│  └──────────────────────────────────────────────────────┘       │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📊 DATABASE SCHEMA

```sql
-- users table
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  github_id TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  access_token TEXT NOT NULL,
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- repos table (cached repo data)
CREATE TABLE repos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  repo_full_name TEXT NOT NULL,
  last_synced DATETIME,
  flow_score INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, repo_full_name)
);

-- branch_suggestions table (cache for suggestions)
CREATE TABLE branch_suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  input_text TEXT NOT NULL,
  suggestions TEXT NOT NULL, -- JSON array
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 🛣️ API ROUTES WITH PAYLOADS

### 1. `/api/branch-suggest` (POST)

**Request:**
```json
{
  "issueTitle": "Add user authentication with OAuth",
  "recentCommits": ["Updated login page", "Fixed auth bug"]
}
```

**Response:**
```json
{
  "suggestions": [
    {
      "name": "feature/oauth-user-authentication",
      "score": 95,
      "reasoning": "Clear feature scope, follows git-flow conventions"
    },
    {
      "name": "feature/add-user-auth",
      "score": 85,
      "reasoning": "Concise and descriptive"
    },
    {
      "name": "feat/user-oauth-integration",
      "score": 75,
      "reasoning": "Alternative conventional commit style"
    }
  ]
}
```

### 2. `/api/pr-description` (POST)

**Request:**
```json
{
  "repoFullName": "user/repo",
  "baseBranch": "main",
  "headBranch": "feature/oauth-auth",
  "commits": [
    {"message": "Add OAuth provider", "sha": "abc123"},
    {"message": "Update login flow", "sha": "def456"}
  ],
  "filesChanged": [
    "src/auth/oauth.ts",
    "src/components/Login.tsx"
  ]
}
```

**Response:**
```json
{
  "description": "## Summary\n\nImplements OAuth authentication...",
  "title": "feat: Add OAuth user authentication",
  "estimatedReviewTime": "15 minutes"
}
```

### 3. `/api/flow-health` (GET)

**Query:** `?repo=user/repo`

**Response:**
```json
{
  "flowScore": 78,
  "metrics": {
    "staleBranches": [
      {"name": "old-feature", "daysSinceUpdate": 45}
    ],
    "openPRs": [
      {"number": 42, "title": "Fix bug", "ageInDays": 12}
    ],
    "mergeFrequency": {
      "last7Days": 5,
      "last30Days": 18
    },
    "averagePRAge": 3.2
  },
  "scoreBreakdown": {
    "branchFreshness": 20,
    "prVelocity": 30,
    "mergeActivity": 28
  }
}
```

### 4. `/api/auth/github` (GET)
Redirects to GitHub OAuth flow.

### 5. `/api/auth/callback` (GET)
Handles GitHub OAuth callback, stores token, creates session.

### 6. `/api/repos` (GET)
Returns user's accessible repositories.

---

## 🤖 LLM PROMPTS

### Branch Name Generator Prompt

```
You are a Git branch naming expert. Generate 3 clean, professional branch names based on the input.

Rules:
- Use git-flow conventions: feature/, fix/, chore/, docs/, refactor/
- Lowercase only, hyphen-separated
- Max 50 characters
- No special characters except hyphens
- Be specific but concise

Input:
Issue Title: {issueTitle}
Recent Commits: {recentCommits}

Output format (JSON):
{
  "suggestions": [
    {"name": "feature/...", "score": 95, "reasoning": "..."},
    {"name": "fix/...", "score": 85, "reasoning": "..."},
    {"name": "chore/...", "score": 75, "reasoning": "..."}
  ]
}

Generate now:
```

### PR Description Generator Prompt

```
You are a senior software engineer writing a pull request description.

Input:
- Base branch: {baseBranch}
- Feature branch: {headBranch}
- Commit messages: {commits}
- Files changed: {filesChanged}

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

Keep it concise but complete. Use professional technical language.
```

---

## 🎨 FRONTEND PAGE STRUCTURE

```
app/
├── layout.tsx                 # Root layout with retro theme
├── page.tsx                   # Landing page (if not logged in)
├── dashboard/
│   └── page.tsx              # Main dashboard (after login)
├── branch-generator/
│   └── page.tsx              # Branch name tool
├── pr-generator/
│   └── page.tsx              # PR description tool
└── flow-health/
    └── page.tsx              # Analytics dashboard

components/
├── ui/
│   ├── PixelButton.tsx       # Retro-styled button
│   ├── ArcadeCard.tsx        # Container with pixel borders
│   ├── FlowScoreGauge.tsx    # Animated circular gauge
│   ├── LevelUpAnimation.tsx  # Celebration animation
│   └── FadingBranch.tsx      # Stale branch visual
├── BranchSuggestions.tsx     # Display 3 suggestions
├── PRPreview.tsx             # Markdown preview
├── FlowMetrics.tsx           # Analytics cards
└── NavBar.tsx                # Top navigation

lib/
├── github.ts                 # GitHub API wrapper
├── ai.ts                     # Groq/OpenAI client
├── db.ts                     # SQLite connection
└── auth.ts                   # Session management
```

---

## ⏱️ 24-HOUR BUILD PLAN

### Hour 0-2: Setup & Infrastructure
- Initialize Next.js with TypeScript + Tailwind
- Set up SQLite with better-sqlite3
- Configure environment variables
- Set up GitHub OAuth app
- Install dependencies (Groq SDK, octokit)

### Hour 2-4: Authentication
- Implement `/api/auth/github` and `/api/auth/callback`
- Create session management with cookies
- Build protected route middleware
- Test OAuth flow end-to-end

### Hour 4-7: AI Branch Generator
- Write LLM prompt engineering
- Implement `/api/branch-suggest`
- Build frontend form + UI
- Add caching layer
- Test with various inputs

### Hour 7-10: PR Description Generator
- Implement GitHub API integration for diffs
- Write PR generation prompt
- Build `/api/pr-description` endpoint
- Create copy-to-clipboard UI
- Add markdown preview

### Hour 10-13: Flow Health Dashboard
- Implement GitHub API calls for branches/PRs
- Build flow score calculation (heuristic-based)
- Create `/api/flow-health` endpoint
- Design metrics cards
- Add chart visualization (simple)

### Hour 13-16: Retro UI Polish
- Design pixel art theme (CSS + Tailwind)
- Build reusable components (PixelButton, ArcadeCard)
- Implement flow score gauge animation
- Add "LEVEL UP" animation trigger
- Create stale branch fade effect

### Hour 16-19: Integration & Bug Fixes
- Connect all pages to APIs
- Add loading states and error handling
- Test with real GitHub repos
- Fix UI responsiveness
- Add keyboard shortcuts (nice-to-have)

### Hour 19-21: Demo Preparation
- Deploy to Vercel
- Create demo repository
- Record demo flow
- Prepare screenshots
- Write README with setup instructions

### Hour 21-24: Final Polish & Rehearsal
- Add sound effects (optional)
- Optimize performance
- Practice 90-second pitch
- Create backup demo video
- Buffer for unexpected issues

---

## 🎤 90-SECOND DEMO SCRIPT

### [0-15s] THE HOOK
"How many times have you stared at a blank branch name field,
typed 'fix-stuff' or 'temp-123', and instantly regretted it?

We built BranchFlow to solve this—and make Git actually fun."

### [15-30s] THE PROBLEM
"Every day, developers lose flow dealing with:
- Inconsistent branch naming
- Writing PR descriptions from scratch
- Not knowing if their team's velocity is healthy

These tiny frictions kill momentum."

### [30-60s] THE DEMO
**[SCREEN: Branch Generator]**
"Watch this: I paste an issue title—'Add OAuth authentication'—
and instantly get three professional, git-flow-compliant branch names.
One click, done.

**[SCREEN: PR Generator]**
Now I'm ready to merge. I click 'Generate PR'—it analyzes my commits
and files changed, and writes a complete, reviewer-friendly description.
Copy, paste, submit.

**[SCREEN: Flow Health Dashboard]**
And here's the magic: our Flow Score. It analyzes stale branches,
PR age, and merge frequency to give you a real-time health check.
When you merge a PR, you LEVEL UP."

### [60-75s] THE THEME CONNECTION
"Branch and Flow. Branches are your code's structure—Flow is your
team's velocity. We make both better with AI."

### [75-90s] THE CLOSER
"BranchFlow is live right now. Connect your GitHub, generate your
first branch name, and see your flow score. Built in 24 hours,
ready to ship today. Let's make Git legendary."

**[End with logo screen + QR code to demo]**

---

## 🚀 DEPLOYMENT CHECKLIST

- [ ] Environment variables configured (GitHub OAuth, Groq API key)
- [ ] SQLite database initialized
- [ ] Deploy to Vercel
- [ ] Test OAuth flow in production
- [ ] Create demo repository with sample data
- [ ] Record backup demo video
- [ ] Prepare pitch deck (optional)
- [ ] QR code to live demo

---

## 🎯 SUCCESS METRICS

**Must Have:**
- ✅ Working GitHub OAuth
- ✅ Branch name generation (3 suggestions)
- ✅ PR description generation
- ✅ Flow score calculation
- ✅ Retro UI theme

**Nice to Have:**
- 🎨 Animations (LEVEL UP, fading branches)
- 📊 Charts for merge frequency
- 🔊 Sound effects
- ⌨️ Keyboard shortcuts

---

Built with speed and purpose for the "Branch and Flow" hackathon theme.
