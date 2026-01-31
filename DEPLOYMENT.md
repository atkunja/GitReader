# 🚀 BranchFlow Deployment Guide

Complete deployment instructions for hackathon demo and production use.

---

## 📋 Pre-Deployment Checklist

- [ ] GitHub OAuth app created
- [ ] Groq API key obtained
- [ ] Environment variables configured
- [ ] Database initialized locally
- [ ] App tested on localhost:3000
- [ ] All features working (branch gen, PR gen, flow health)

---

## 🏃 Quick Local Setup (5 Minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Initialize Database
```bash
npm run db:init
```

### Step 3: Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
GITHUB_CLIENT_ID=<from github.com/settings/developers>
GITHUB_CLIENT_SECRET=<from github.com/settings/developers>
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/callback

GROQ_API_KEY=<from console.groq.com>

SESSION_SECRET=$(openssl rand -base64 32)

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 4: Create GitHub OAuth App

1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - **App name**: BranchFlow Local
   - **Homepage**: http://localhost:3000
   - **Callback**: http://localhost:3000/api/auth/callback
4. Copy credentials to `.env`

### Step 5: Run
```bash
npm run dev
```

Visit http://localhost:3000 🎉

---

## ☁️ Vercel Deployment (Production)

### Option 1: Deploy via Vercel Dashboard

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "feat: BranchFlow hackathon submission"
git branch -M main
git remote add origin https://github.com/yourusername/branchflow.git
git push -u origin main
```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Project"
   - Select your GitHub repo
   - Framework: Next.js (auto-detected)

3. **Add Environment Variables**

In Vercel project settings → Environment Variables:

```
GITHUB_CLIENT_ID = <your_production_client_id>
GITHUB_CLIENT_SECRET = <your_production_secret>
GITHUB_CALLBACK_URL = https://your-app.vercel.app/api/auth/callback
GROQ_API_KEY = <your_groq_key>
SESSION_SECRET = <generate new: openssl rand -base64 32>
NEXT_PUBLIC_APP_URL = https://your-app.vercel.app
```

4. **Create Production GitHub OAuth App**
   - Go to https://github.com/settings/developers
   - Create **new** OAuth app (separate from local)
   - **Homepage**: https://your-app.vercel.app
   - **Callback**: https://your-app.vercel.app/api/auth/callback
   - Use these credentials in Vercel env vars

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Visit your live app!

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts, then add env vars via dashboard
```

---

## 🗄️ Database Considerations

### Development (SQLite)
- Works great for hackathon/demo
- File-based (`branchflow.db`)
- No external dependencies
- **Limitation**: Not persistent on Vercel (ephemeral filesystem)

### Production Options

#### Option A: Keep SQLite (Quick Demo)
- Database resets on each deployment
- Fine for hackathon demo
- Users will need to re-authenticate occasionally

#### Option B: Upgrade to Turso (Recommended)
Free serverless SQLite with persistence:

```bash
# Install Turso
curl -sSfL https://get.tur.so/install.sh | bash

# Create database
turso db create branchflow

# Get connection URL
turso db show branchflow

# Update lib/db.ts to use Turso
```

#### Option C: PostgreSQL (Production-Ready)
Use Vercel Postgres or Supabase:

```bash
# Install pg
npm install pg

# Update lib/db.ts to use PostgreSQL client
```

---

## 🎯 Hackathon Demo Setup

### For Live Demos

1. **Pre-load Test Data**
```bash
# Create demo repos with:
- Stale branches (>30 days old)
- Open PRs (various ages)
- Recent merge activity

# Test repos:
- your-username/demo-active (high flow score)
- your-username/demo-stale (low flow score)
```

2. **Prepare Screenshots**
   - Landing page
   - Branch generator results
   - PR description output
   - Flow health dashboard with high score
   - Level up animation (screenshot or gif)

3. **Test on Multiple Devices**
   - Desktop (Chrome, Firefox)
   - Mobile (responsive check)
   - Tablet (iPad size)

4. **Backup Plan**
   - Record demo video (in case of Wi-Fi issues)
   - Have screenshots ready
   - Test with personal hotspot

### Demo Flow (2 minutes)

**[0-30s] Landing Page**
- Show retro theme
- Click "Connect GitHub"
- OAuth flow (pre-authenticated)

**[30-60s] Branch Generator**
- Enter: "Add user authentication with OAuth"
- Show 3 suggestions
- Copy feature/oauth-user-authentication

**[60-90s] PR Generator**
- Select demo repo
- Base: main, Head: feature/oauth-auth
- Generate description
- Show complete output

**[90-120s] Flow Health**
- Select demo-active repo
- Show Flow Score: 78
- Explain score breakdown
- Show level up animation (if score ≥70)

---

## 🔒 Security Checklist

- [ ] `.env` added to `.gitignore`
- [ ] GitHub secrets not committed
- [ ] Session secret is strong (32+ chars)
- [ ] OAuth callback URL matches exactly
- [ ] HTTPS enforced in production
- [ ] CORS configured correctly
- [ ] Rate limiting considered (for production)

---

## 🐛 Common Deployment Issues

### Issue: "Invalid redirect_uri"
**Fix**: Ensure GitHub OAuth callback URL exactly matches:
```
Local: http://localhost:3000/api/auth/callback
Prod: https://your-app.vercel.app/api/auth/callback
```

### Issue: "Database not found" in production
**Fix**: Initialize DB on first deploy or use Turso/PostgreSQL

### Issue: "Groq API rate limit"
**Fix**:
- Upgrade Groq plan
- Add request caching
- Switch to OpenAI

### Issue: "Session not persisting"
**Fix**: Check SESSION_SECRET is set in Vercel env vars

### Issue: "CORS error"
**Fix**: Ensure NEXT_PUBLIC_APP_URL matches deployment URL

---

## 📊 Monitoring & Analytics

### Vercel Analytics
```bash
npm install @vercel/analytics

# Add to app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout() {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### Error Tracking (Optional)
```bash
npm install @sentry/nextjs

# Configure sentry.config.js
```

---

## 🎨 Post-Deployment Customization

### Update Branding
- Edit `app/page.tsx` for landing page copy
- Change color scheme in `tailwind.config.ts`
- Update meta tags in `app/layout.tsx`

### Add Custom Domain
1. Buy domain (Namecheap, Google Domains)
2. Add to Vercel project → Settings → Domains
3. Update DNS records
4. Update GitHub OAuth callback URL
5. Update environment variables

---

## 📈 Performance Optimization

### Before Hackathon Submission

1. **Lighthouse Audit**
```bash
npm run build
npm run start
# Run Lighthouse in Chrome DevTools
# Target: >90 Performance, >95 Accessibility
```

2. **Image Optimization**
- Use Next.js Image component
- Compress avatar images
- Add loading states

3. **Code Splitting**
- Already handled by Next.js
- Verify with bundle analyzer:
```bash
npm install @next/bundle-analyzer
```

4. **Caching**
- Add caching headers to API routes
- Cache GitHub API responses (10 minutes)
- Cache AI responses for same inputs

---

## ✅ Pre-Demo Final Check

**30 minutes before demo:**
- [ ] App is live and accessible
- [ ] OAuth flow works
- [ ] All 3 features functional
- [ ] Test repos prepared
- [ ] Screenshots/video backup ready
- [ ] Pitch script practiced
- [ ] QR code to live app created
- [ ] Laptop charged
- [ ] Internet connection stable

**5 minutes before demo:**
- [ ] Open app in browser
- [ ] Pre-authenticate GitHub
- [ ] Clear browser cache (fresh demo)
- [ ] Close unnecessary tabs
- [ ] Set display brightness high
- [ ] Disable notifications

---

## 🏆 Hackathon Submission

### What to Include

1. **GitHub Repository**
   - Clean, well-organized code
   - Comprehensive README
   - License file (MIT)
   - Screenshots in `/docs/images`

2. **Live Demo**
   - Deployed on Vercel
   - Working OAuth
   - Test data pre-loaded

3. **Video Demo (2 min)**
   - Record with Loom/QuickTime
   - Follow 90-second script
   - Add to README as YouTube link

4. **Pitch Deck (Optional)**
   - Slide 1: Problem
   - Slide 2: Solution
   - Slide 3: Demo
   - Slide 4: Tech Stack
   - Slide 5: Theme Alignment

### Submission Checklist
- [ ] Code pushed to GitHub
- [ ] README is complete
- [ ] Live demo URL works
- [ ] Video demo recorded
- [ ] Screenshots added
- [ ] Pitch practiced
- [ ] Backup plan ready

---

## 🎉 You're Ready!

Your BranchFlow app is:
- ✅ Deployed and accessible
- ✅ Fully functional
- ✅ Polished and demo-ready
- ✅ Aligned with "Branch and Flow" theme

**Go win that hackathon! 🚀🎮**
