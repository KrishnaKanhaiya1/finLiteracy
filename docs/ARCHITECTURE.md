# ARCHITECTURE.md - NaviMoney Technical Architecture

## System Design

### Frontend Architecture

```
Next.js 14 (React 18 + TypeScript)
├── App Router (pages/)
├── Components
│   ├── Layout (Navbar, SidebarLayout)
│   ├── Auth (LoginForm, RegisterForm)
│   ├── Dashboard (DashboardPage, Charts)
│   ├── Lessons (LessonCard, LessonQuiz)
│   ├── Coach (ChatInterface, ScamDetector)
│   └── Admin (AnalyticsDashboard)
├── Lib
│   ├── api.ts (API client with interceptors)
│   ├── store.ts (Zustand state management)
│   └── i18n.ts (Multi-language support)
└── Styles (Tailwind CSS + Dark Mode)
```

**State Management:** Zustand for auth and app state
**API Calls:** Axios with JWT auth interceptor
**Charts:** Recharts for analytics visualization
**Icons:** Lucide React icons
**Notifications:** React Hot Toast

### Backend Architecture

```
Express.js (Node.js + TypeScript)
├── Routes (API endpoints)
├── Controllers (Request handlers)
├── Services (Business logic)
│   ├── AICoachService (OpenAI integration)
│   ├── RiskScoringService (Algorithm)
│   ├── LessonService (Content management)
│   └── NotificationService (Alerts)
├── Middleware (Auth, Error handling)
├── Database
│   ├── Connection pool (pg)
│   └── Migration system
└── Utils (JWT, Password, Validators)
```

**Database:** PostgreSQL with connection pooling
**ORM:** Custom query builder (not heavy ORM)
**Authentication:** JWT (HS256)
**Validation:** Joi schema validation
**Rate Limiting:** Express rate-limit middleware

### Database Design

**Entity-Relationship Diagram:**

```
Users
├── Risk Profiles (1:1)
├── Lesson Progress (1:Many)
│   └── Lessons (Many:1)
├── Quiz Answers (1:Many)
├── Conversations (1:Many)
│   └── Messages (1:Many)
├── Achievements (1:Many)
├── Health Scores (1:Many)
├── Financial Alerts (1:Many)
└── Scam Reports (1:Many)

Lessons
├── Quiz Questions (1:Many)
└── Lesson Progress (1:Many)
```

---

## AI Integration Strategy

### LLM Prompting

**System Prompt Structure:**
```
Role: You are NaviMoney, an AI financial coach for Indian youth
Goal: Explain financial concepts simply with examples
Constraints:
  - NO stock tips or recommendations
  - NO guaranteed return promises
  - ALWAYS include risk disclaimers
  - Use rupees (₹), Nifty 50, Indian context
Language Preference: [User's selected language]
```

**Safety Filters:**
1. Pre-processing: Check for prohibited terms
2. LLM response validation: Ensure no promises made
3. Post-processing: Add disclaimers if needed
4. Fallback: If API fails, use FAQ database

### Scam Detection Algorithm

**Hybrid Approach:**
```
Input Text
  ├─ Rule-based Analysis (50%)
  │  ├─ Regex patterns for red flags
  │  ├─ Keyword detection
  │  └─ Structure analysis
  └─ LLM Analysis (50%)
     ├─ Context understanding
     ├─ Deception detection
     └─ Severity scoring

Output: Risk Score (0-100) + Red Flags + Explanation
```

**Red Flags Detected:**
- Guaranteed returns
- Unrealistic profit claims
- Urgency/scarcity tactics
- Unregistered advisors
- Risk-free claims
- Market manipulation

### Multi-Language Support

**Implementation:**
```
Frontend:
  useAppStore -> store.language = 'en'|'hi'|'ml'
  t(key, language) -> translation lookup

Backend:
  1. Store lesson content in multiple languages
  2. LLM responses via language-specific system prompt
  3. Fallback chain: Requested → English → Error
```

---

## Security Architecture

### Authentication Flow

```
Register:
  1. Validate email (unique)
  2. Hash password (bcrypt, 10 rounds)
  3. Create user record
  4. Generate JWT (7-day expiry)
  5. Return token to client

Login:
  1. Find user by email
  2. Verify password (bcrypt compare)
  3. Generate new JWT
  4. Return token + user data
  5. Client stores in localStorage

Protected Routes:
  1. Extract JWT from Authorization header
  2. Verify signature with secret
  3. Extract payload (userId, email)
  4. Proceed to controller
  5. If invalid: return 401 Unauthorized
```

### Data Protection

- **Transfer:** HTTPS in production (TLS 1.3)
- **Storage:** PostgreSQL with encrypted connections
- **Passwords:** bcrypt hashing (never plain text)
- **Tokens:** Short-lived JWT (7 days)
- **Secrets:** Environment variables only
- **Logs:** No sensitive data logged

### API Security

```
Rate Limiting:
  - 100 requests per 15 minutes per IP
  - Prevents brute force and DoS

CORS:
  - Whitelist frontend domain only
  - No credentials in cross-site requests

Input Validation:
  - Joi schema validation on all inputs
  - SQL injection prevention (parameterized queries)
  - XSS protection via content-type headers
```

---

## Performance Optimization

### Frontend

- **Code Splitting:** Automatic via Next.js
- **Image Optimization:** next/image component
- **CSS:** Tailwind (PurgeCSS removes unused)
- **Lazy Loading:** Dynamic imports for heavy components
- **Caching:** Browser cache headers + ISR

### Backend

- **Database Indexing:**
  ```sql
  CREATE INDEX idx_users_email ON users(email);
  CREATE INDEX idx_lesson_progress_user ON lesson_progress(user_id);
  CREATE INDEX idx_messages_conversation ON messages(conversation_id);
  ```

- **Query Optimization:**
  - N+1 query prevention (JOIN when needed)
  - Pagination for large result sets
  - Projection (SELECT only needed fields)

- **Caching:**
  - Redis-ready for session storage
  - Memory cache for static lessons
  - Lesson recommendations cached

### Scalability Considerations

```
Current: Single instance
├─ Backend: pm2 for process management
├─ Database: PostgreSQL connection pooling
└─ Frontend: Static site generation

Future: Distributed
├─ Backend: Load balancer + multiple instances
├─ Database: Read replicas + caching layer
└─ Frontend: CDN distribution + edge functions
```

---

## Testing Strategy

### Unit Tests

**Risk Scoring:**
```typescript
describe('Risk Scoring', () => {
  test('conservative profile', () => {
    const result = calculateRiskScore(data);
    expect(result.category).toBe('Conservative');
    expect(result.score).toBeLessThan(30);
  });
});
```

**Simulator:**
```typescript
describe('SIP Calculator', () => {
  test('compounds correctly', () => {
    const result = simulateSIP(5000, 12, 10);
    expect(result.finalAmount).toBeGreaterThan(350000);
  });
});
```

### Integration Tests

- API endpoints with mock database
- Auth flow (register → login → protected route)
- Lesson completion → achievement unlock
- Scam analysis end-to-end

---

## Deployment Architecture

### Docker Compose Setup

```yaml
postgres:
  - PostgreSQL 15
  - Health checks enabled
  - Volume for persistence

backend:
  - Node 18 Alpine
  - npm start (compiled JS)
  - Environment-based config
  - Depends on postgres

frontend:
  - Node 18 Alpine
  - next start (production build)
  - Environment-based API_URL
  - Depends on backend

volumes:
  postgres_data: {} # Persisted between restarts
```

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/database_name

# Auth
JWT_SECRET=your-secret

# AI
OPENAI_API_KEY=sk-...

# Twilio (optional)
TWILIO_ACCOUNT_SID=...

# Firebase (optional)
FIREBASE_PROJECT_ID=...

# App URLs
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Monitoring & Logging

### Backend Logging

```typescript
// Development: Console + file logs
// Production: Structured JSON logs for aggregation

logger.info('User registered', { userId, email });
logger.error('API call failed', { error, endpoint });
```

### Performance Monitoring

- Response time tracking
- Database query timing
- Error rate tracking
- User engagement metrics

---

## Extension Points

### Adding Features

**New LLM Prompt:**
```typescript
// Add to aiCoachService.ts
const systemPrompts = {
  'financial_planning': 'You are a financial advisor helping with...',
  'tax_optimization': 'You are a tax expert...'
};
```

**New Lesson Category:**
```typescript
// Add to database and update UI
const categories = [
  'Basics', 'Budgeting', 'Investing', 'Safety', 'Taxes'
];
```

**New Scoring Algorithm:**
```typescript
// Implement new service, wire into controller
class AdvancedRiskScoringService extends RiskScoringService {
  async calculateScore() { /* Enhanced logic */ }
}
```

---

## Compliance & Standards

- **Financial Education:** NCFM-aligned, NSE guidelines
- **Data Privacy:** GDPR-ready (user data exports, deletion)
- **Security:** OWASP Top 10 addressed
- **Accessibility:** WCAG 2.1 AA (keyboard nav, contrast)

---

**Last Updated:** March 2026
**Maintained by:** NaviMoney Team
