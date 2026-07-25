# NaviMoney (finLiteracy) — Enterprise Financial Platform

[![CI Build](https://github.com/KrishnaKanhaiya1/finLiteracy/actions/workflows/ci.yml/badge.svg)](https://github.com/KrishnaKanhaiya1/finLiteracy/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-v14.x-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v5.x-blue.svg)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express-v4.18-green.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v15.x-blue.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Supported-blue.svg)](https://www.docker.com/)

A production-grade youth financial literacy platform featuring interactive gamified micro-lessons, a real-time stock trading simulator, dynamic ledger tracking, and automated Twilio SMS notifications.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client[Next.js Frontend Client] --> API[Express.js REST API Server]
    API --> Auth[JWT & Role Middleware]
    API --> DB[(PostgreSQL Database)]
    API --> Stock[Live Stock Price Engine]
    API --> SMS[Twilio Alert Service]
```

---

## 🛠️ Quick Start

```bash
git clone https://github.com/KrishnaKanhaiya1/finLiteracy.git
cd finLiteracy
cp .env.example .env
docker-compose up --build
```
