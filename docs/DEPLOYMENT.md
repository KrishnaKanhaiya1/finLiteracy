# DEPLOYMENT.md - Production Deployment Guide

## Pre-Deployment Checklist

### Environment Setup

```bash
# 1. PostgreSQL Database
- Ensure PostgreSQL 14+ is installed
- Create user and database:
  createuser navimoney -P
  createdb navimoney_db -O navimoney

# 2. Environment Variables
cp .env.example .env
# Edit .env with production values:
# - DATABASE_URL: prod database
# - JWT_SECRET: strong random key
# - OPENAI_API_KEY: your API key
# - NODE_ENV: production

# 3. Install Dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
```

### Production Secrets

```env
# REQUIRED - Change from defaults!
JWT_SECRET=<64-char random string>
DATABASE_URL=postgresql://user:password@localhost:5432/database_name
OPENAI_API_KEY=sk-<your key>

# OPTIONAL but recommended
TWILIO_ACCOUNT_SID=<your SID>
TWILIO_AUTH_TOKEN=<your token>
TWILIO_PHONE_NUMBER=+1...

# Admin credentials
ADMIN_USERNAME=<strong admin user>
ADMIN_PASSWORD=<strong password>
```

---

## Docker Deployment

### Option 1: Docker Compose (Recommended)

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Verify services
docker-compose ps
docker-compose logs backend
docker-compose logs frontend

# Stop services
docker-compose down
```

### Option 2: Individual Containers

```bash
# Build backend
docker build -t navimoney-backend:latest ./backend
docker run -d \
  --name navimoney-backend \
  -p 5000:5000 \
  -e DATABASE_URL=postgresql://user:password@localhost:5432/database_name \
  -e JWT_SECRET=your-secret \
  -e OPENAI_API_KEY=sk-... \
  navimoney-backend:latest

# Build frontend
docker build -t navimoney-frontend:latest ./frontend
docker run -d \
  --name navimoney-frontend \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://backend:5000/api \
  navimoney-frontend:latest
```

---

## Manual Deployment

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Build TypeScript
npm run build

# Run migrations
npm run db:migrate

# Seed initial data
npm run seed

# Start production server
NODE_ENV=production npm start

# Or with PM2 (recommended for production)
pm2 start dist/index.js --name navimoney-backend --env production
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Build Next.js
npm run build

# Start production server
npm start

# Or with PM2
pm2 start npm --name navimoney-frontend -- start
```

---

## Reverse Proxy Setup (Nginx)

```nginx
upstream backend {
    server localhost:5000;
}

upstream frontend {
    server localhost:3000;
}

server {
    listen 80;
    server_name navimoney.app;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name navimoney.app;
    
    # SSL certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/navimoney.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/navimoney.app/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
    
    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # API Backend
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Health check endpoint
    location /health {
        proxy_pass http://backend;
        access_log off;
    }
    
    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## Database Backup & Recovery

### Automated Backups

```bash
# Create backup
pg_dump -U navimoney -d navimoney_db > backup_$(date +%Y%m%d_%H%M%S).sql

# With compression
pg_dump -U navimoney -d navimoney_db | gzip > backup.sql.gz

# Restore backup
psql -U navimoney -d navimoney_db < backup.sql

# Or from compressed
gunzip -c backup.sql.gz | psql -U navimoney -d navimoney_db
```

### Backup Script (Cron)

```bash
#!/bin/bash
# /etc/cron.daily/backup-navimoney.sh

BACKUP_DIR="/var/backups/navimoney"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="navimoney_db"
DB_USER="navimoney"

mkdir -p $BACKUP_DIR

# Take backup
pg_dump -U $DB_USER -d $DB_NAME | gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

# Upload to S3 (optional)
# aws s3 cp $BACKUP_DIR/backup_$TIMESTAMP.sql.gz s3://navimoney-backups/
```

---

## Monitoring & Logging

### Health Checks

```bash
# Backend health
curl http://localhost:5000/api/health

# Frontend health
curl http://localhost:3000

# Database connection
psql -U navimoney -d navimoney_db -c "SELECT 1"
```

### Log Aggregation

Setup with Elasticsearch + Logstash + Kibana:

```json
{
  "filebeat": {
    "inputs": [
      {
        "type": "log",
        "enabled": true,
        "paths": ["/var/log/navimoney/backend.log"]
      }
    ],
    "output": {
      "elasticsearch": {
        "hosts": ["localhost:9200"]
      }
    }
  }
}
```

---

## Performance Optimization

### Database Optimization

```sql
-- Create essential indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_lesson_progress_user_id ON lesson_progress(user_id);
CREATE INDEX idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_scam_reports_user_id ON scam_reports(user_id);

-- Enable query statistics
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Check slow queries
SELECT query, calls, mean_time FROM pg_stat_statements 
ORDER BY mean_time DESC LIMIT 10;
```

### Redis Caching

```env
# Add to .env
REDIS_URL=redis://localhost:6379

# Backend integration
import redis from 'redis';
const cacheClient = redis.createClient();

// Cache lesson recommendations
async getLessons(userId) {
    const cached = await cacheClient.get(`lessons:${userId}`);
    if (cached) return JSON.parse(cached);
    
    const lessons = await fetch...();
    await cacheClient.setex(`lessons:${userId}`, 3600, JSON.stringify(lessons));
    return lessons;
}
```

### Frontend Optimization

```javascript
// Next.js Optimization
// pages/lessons/[id].js
export async function getStaticProps({ params }) {
  return {
    props: { lesson: await fetchLesson(params.id) },
    revalidate: 3600, // ISR: revalidate every hour
  };
}

export async function getStaticPaths() {
  return {
    paths: [], // Build on-demand
    fallback: 'blocking',
  };
}
```

---

## Security Hardening

### OWASP Top 10 Mitigation

```javascript
// 1. SQL Injection: Use parameterized queries
db.query('SELECT * FROM users WHERE email = $1', [email]);

// 2. Authentication: JWT with short expiry
const token = jwt.sign(payload, secret, { expiresIn: '7d' });

// 3. Sensitive Data: HTTPS enforced
  // Use SSL/TLS certificates

// 4. XML External Entities: No XML parsing
// Use JSON instead

// 5. Broken Access Control: RBAC enforced
if (!user.isAdmin) return unauthorized();

// 6. Security Misconfiguration: Environment vars
require('dotenv').config();

// 7. XSS: Content Security Policy
app.use(helmet.contentSecurityPolicy());

// 8. Insecure Deserialization: No unsafe eval
// Validate all inputs with Joi

// 9. Using Components with Known Vulnerabilities
npm audit fix

// 10. Insufficient Logging: Structured logging
logger.error('Suspicious activity', { userId, action });
```

---

## Scaling Strategy

### Horizontal Scaling

```
Load Balancer (nginx/HAProxy)
├── Backend Instance 1
├── Backend Instance 2
├── Backend Instance 3
└── Backend Instance N

Shared:
├── PostgreSQL (primary) + replicas
├── Redis cache
└── File storage (S3)
```

### Kubernetes Deployment (Optional)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: navimoney-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: navimoney-backend
  template:
    metadata:
      labels:
        app: navimoney-backend
    spec:
      containers:
      - name: backend
        image: navimoney-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: navimoney-secrets
              key: database-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 5000
          initialDelaySeconds: 10
          periodSeconds: 10
```

---

## Monitoring Alerts

### Key Metrics to Monitor

```
Application:
- Response time (P95, P99)
- Error rate (4xx, 5xx)
- API call latency
- Database query time

Infrastructure:
- CPU usage (alert > 80%)
- Memory usage (alert > 85%)
- Disk space (alert < 10% free)
- Database connection pool

Business:
- User sign-ups
- Lesson completion rate
- Scam reports count
- Daily active users
```

---

## Rollback Procedures

```bash
# Docker rollback
docker pull navimoney-backend:v1.0.0
docker-compose down
docker-compose up -d

# Database rollback
pg_restore -U navimoney -d navimoney_db backup.sql

# Code rollback
git checkout <previous-commit>
npm run build
pm2 restart navimoney-backend
```

---

## Post-Deployment Checklist

- [ ] All environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Database backups automated
- [ ] Monitoring alerts set up
- [ ] Log aggregation working
- [ ] CDN configured (if using)
- [ ] Email notifications working
- [ ] API rate limiting configured
- [ ] Database indexes created
- [ ] Security headers configured
- [ ] Load testing passed
- [ ] Disaster recovery plan documented

---

**Last Updated:** March 2026
