# 🚀 BranchFlow - Quick Start Guide

Get up and running in 5 minutes!

---

## ⚡ Super Quick Setup

```bash
# 1. Install dependencies
npm install

# 2. Initialize database
npm run db:init

# 3. Create environment file
cp .env.example .env

# 4. Edit .env with your credentials (see below)
# Then...

# 5. Run the app
npm run dev

# 6. Visit http://localhost:3000
```

---

## 🔑 Required Credentials

### 1. GitHub OAuth App
**Create at**: [github.com/settings/developers](https://github.com/settings/developers)

Click "New OAuth App":
- **Name**: BranchFlow Local
- **Homepage**: `http://localhost:3000`
- **Callback**: `http://localhost:3000/api/auth/callback`

Copy to `.env`:
```env
GITHUB_CLIENT_ID=your_client_id_here
GITHUB_CLIENT_SECRET=your_client_secret_here
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/callback
```

### 2. Groq API Key
**Get at**: [console.groq.com](https://console.groq.com)

1. Sign up (free)
2. Go to API Keys
3. Create new key
4. Copy to `.env`:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Session Secret
**Generate**:
```bash
openssl rand -base64 32
```

Copy to `.env`:
```env
SESSION_SECRET=paste_generated_secret_here
```

### 4. App URL
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 📋 Complete .env Example

```env
GITHUB_CLIENT_ID=Iv1.abc123def456
GITHUB_CLIENT_SECRET=1234567890abcdef1234567890abcdef12345678
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/callback

GROQ_API_KEY=gsk_abc123def456xyz789

SESSION_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## ✅ Verify Setup

1. **App Loads**: Visit `http://localhost:3000` → See landing page
2. **OAuth Works**: Click "Connect GitHub" → Redirects to GitHub → Redirects back
3. **Branch Gen Works**: Enter issue title → Click Generate → See 3 suggestions
4. **PR Gen Works**: Select repo + branches → Click Generate → See PR description
5. **Flow Health Works**: Select repo → Click Analyze → See flow score

---

## 🐛 Common Issues

### "Cannot find module 'better-sqlite3'"
```bash
npm install
```

### "Database not found"
```bash
npm run db:init
```

### "GitHub OAuth error"
- Check Client ID/Secret are correct
- Verify callback URL matches exactly: `http://localhost:3000/api/auth/callback`
- Make sure no typos in `.env`

### "Groq API error"
- Verify API key is correct
- Check you have free credits at [console.groq.com](https://console.groq.com)

### Port 3000 already in use
```bash
# Kill existing process
lsof -ti:3000 | xargs kill

# Or use different port
PORT=3001 npm run dev
```

---

## 📚 Next Steps

- **Read**: [README.md](README.md) for full documentation
- **Deploy**: [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel deployment
- **Demo**: [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for hackathon pitch
- **Technical**: [BRANCHFLOW_COMPLETE_SPEC.md](BRANCHFLOW_COMPLETE_SPEC.md) for architecture

---

## 🎯 Quick Test

Once running:

1. **Login**: Connect GitHub → Authorize
2. **Branch**: Dashboard → Branch Generator → Enter "Add user auth" → Generate
3. **PR**: Dashboard → PR Generator → Select repo → Enter branches → Generate
4. **Flow**: Dashboard → Flow Health → Select repo → Analyze

All three should work! 🎉

---

## 💡 Tips

- Use **Groq** for fast AI (2-3 seconds)
- Test with **real repos** for accurate flow scores
- Create **test repos** with stale branches for demo
- **Pre-authenticate** before hackathon demo

---

## 🆘 Need Help?

- Check [README.md](README.md) for detailed docs
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment issues
- Review `.env.example` for correct format
- Verify all dependencies installed: `npm install`

---

**Ready to level up your Git workflow! 🎮**
