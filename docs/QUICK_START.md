# QUICK_START.md - Get Running in 5 Minutes

## The Absolute Fastest Way

### For Linux/macOS
```bash
cd finLit
./scripts/setup.sh
# This automatically handles everything!
```

### For Windows
```powershell
cd finLit
.\scripts\setup.bat
# This automatically handles everything!
```

---

## Manual 5-Step Start

### Step 1: Prepare Environment (1 min)
```bash
cd finLit
cp .env.example .env
# Edit .env if needed (or use defaults for demo)
```

### Step 2: Backend Setup (2 min)
```bash
cd backend
npm install
npm run db:migrate
npm run seed
```

### Step 3: Backend Start (new terminal)
```bash
cd backend
npm run dev
# Waits for connection on http://localhost:5000
```

### Step 4: Frontend Setup (1 min) - new terminal
```bash
cd frontend
npm install
```

### Step 5: Frontend Start (new terminal)
```bash
cd frontend
npm run dev
# Opens http://localhost:3000
```

---

## Instant Docker Start

```bash
docker-compose up --build -d
# Everything runs in background
# Access at http://localhost:3000
```

---

## Login Credentials

### Regular User
```
Email: demo@navimoney.app
Password: demo123456
```

### Admin User
```
Email: admin@navimoney.app
Password: admin123456
```

---

## What to Try First

### As Regular User
1. **Login** with demo@navimoney.app
2. **View Dashboard** - See your progress metrics
3. **Take Lesson** - Go to Lessons, take "What is Money?" quiz
4. **Talk to Coach** - Go to Coach, ask "How do I start investing?"
5. **Check Scams** - Paste "Get rich quick! Limited slots!" in scam detector
6. **Simulate Investment** - Go to Simulator, adjust SIP sliders

### As Admin
1. **Login** with admin@navimoney.app
2. **View Analytics** - See pie charts and bar charts of user data
3. **Review Stats** - View lesson completion rates, scam reports

### Chrome Extension
1. Go to `chrome://extensions`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked" button
4. Select `finLit/chrome-extension` folder
5. Now visit any webpage and click extension icon
6. Paste suspicious text to analyze

---

## Core API Endpoints (for testing)

### Without Authentication
```bash
POST /api/auth/register
POST /api/auth/login
POST /api/ai-coach/analyze-scam
```

### With JWT Token (in Authorization header)
```bash
GET /api/auth/profile
POST /api/ai-coach/chat
GET /api/lessons
POST /api/lessons/:id/complete
GET /api/simulator/sip
GET /api/dashboard
```

### Admin Only
```bash
GET /api/dashboard/admin
```

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Check database connection
npm run db:migrate

# Check environment variables
cat .env
```

### Frontend won't start
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run dev

# Check port 3000 availability
```

### Extension not loading
- Make sure `manifest.json` exists in chrome-extension/
- Go to `chrome://extensions/` (not chrom**e**)
- Toggle "Developer mode" OFF then ON
- Try "Load unpacked" again

### Database issues
```bash
# Reset database completely
npm run db:drop
npm run db:migrate
npm run seed

# Check PostgreSQL is running
psql -U navimoney -d navimoney_db -c "SELECT 1"
```

---

## Common Commands

```bash
# Development
npm run dev              # Start with hot reload
npm run build           # Build for production
npm start               # Start production build
npm test                # Run tests
npm run lint            # Check code style

# Database
npm run db:migrate      # Run migrations
npm run db:drop         # Delete all tables
npm run seed            # Populate demo data

# Production
docker-compose up -d    # Start all services in background
docker-compose down     # Stop all services
docker-compose logs     # View service logs
```

---

## File Structure Quick Reference

```
finLit/
├── backend/
│   ├── src/
│   │   ├── index.ts           ← Main Express app
│   │   ├── services/          ← Business logic
│   │   ├── controllers/       ← API endpoints
│   │   ├── routes/            ← Route definitions
│   │   ├── database/          ← ORM & migrations
│   │   └── middleware/        ← Auth, errors
│   └── package.json
│
├── frontend/
│   ├── app/                   ← Next.js pages
│   ├── components/            ← React components
│   ├── lib/                   ← Utilities, API client
│   └── package.json
│
├── chrome-extension/
│   ├── manifest.json          ← Extension config
│   ├── popup.html/popup.js    ← Popup UI
│   ├── content.js             ← Page scanner
│   └── background.js          ← Service worker
│
├── docs/
│   ├── FEATURES.md            ← This document
│   ├── DEPLOYMENT.md          ← Prod setup
│   └── ARCHITECTURE.md        ← System design
│
├── scripts/
│   ├── setup.sh               ← Unix setup
│   ├── setup.bat              ← Windows setup
│   └── demo.sh                ← Feature walkthrough
│
├── .env.example               ← Config template
├── docker-compose.yml         ← All services
└── README.md                  ← Full docs
```

---

## 🚀 Ready to Impress Judges?

**5-Minute Demo Script:**
```
1. (30s) Login → Show dashboard metrics
2. (60s) Lessons → Complete quiz quickly
3. (60s) Coach → Ask in Hindi: "मुझे निवेश कैसे शुरू करना चाहिए?"
4. (60s) Simulator → Show 10-year SIP projection with slider
5. (30s) Scam Detector → Paste fake offer, show analysis
6. (30s) Admin → Show analytics pie charts
7. (30s) Extension → Load and demo on suspicious webpage
```

Total time: ~5 minutes showing core features + wow factors (multi-language, scam detection, extension)

---

**Last Updated:** March 2026
