# NaviMoney (finLiteracy) — Youth Financial Literacy Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.x-black.svg?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express-4.18-green.svg?style=for-the-badge&logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

A full-stack financial literacy and stock trading simulator built for youth education. **NaviMoney** features interactive gamified micro-lessons, virtual stock trading simulation, budget tracking ledgers, and automated Twilio SMS alert notifications.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    Client[Next.js Frontend Client] --> API[Express.js REST API Server]
    API --> Auth[JWT Authentication Middleware]
    API --> DB[(PostgreSQL Database)]
    API --> StockEngine[Virtual Stock Market Simulator]
    API --> SMS[Twilio SMS Alert Service]
```

---

## ✨ Key Feature Modules

* **Gamified Micro-Lessons**: Interactive modules covering personal budgeting, compound interest, and stock market fundamentals.
* **Virtual Stock Simulator**: Real-time trading simulator for practicing portfolio management with virtual currency.
* **Coach AI Advisory**: Conversational AI assistant providing financial education guidance.

---

## 🚀 Getting Started

```bash
git clone https://github.com/KrishnaKanhaiya1/finLiteracy.git
cd finLiteracy

npm install
docker-compose up --build
```
