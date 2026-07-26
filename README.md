# 💰 NaviMoney (finLiteracy) — Enterprise Financial Platform

[![Next.js](https://img.shields.io/badge/Next.js-v14.x-black.svg?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v5.x-blue.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express-v4.18-green.svg?style=for-the-badge&logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v15-blue.svg?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

> **A production-grade youth financial literacy platform featuring gamified micro-lessons, a real-time stock trading simulator, dynamic ledger tracking, and automated Twilio SMS notifications.**

---

## 💡 System Architecture

```mermaid
graph TD
    Client[Next.js Frontend Client] --> API[Express.js REST API Server]
    API --> Auth[JWT & Role Middleware]
    API --> DB[(PostgreSQL Database)]
    API --> Stock[Live Stock Price Engine]
    API --> SMS[Twilio Alert Service]
```

---

## 🛠️ Local Setup

```bash
git clone https://github.com/KrishnaKanhaiya1/finLiteracy.git
cd finLiteracy
npm install
docker-compose up --build
```
