# 🚀 BitFlow — AI-Powered Smart Tender Management System

A modern full-stack web application that automates the tender and bidding process with AI-powered bid scoring, fraud detection, and vendor evaluation.

## ⚡ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite, Tailwind CSS v3, React Router v6, Recharts |
| **Backend** | Node.js + Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT (access + refresh tokens), bcrypt, RBAC |
| **AI/ML** | Multi-criteria scoring, statistical fraud detection, vendor evaluation |
| **Real-time** | Socket.IO |

## 🏗️ Features

### Admin Module
- Create, publish, close, and manage tenders
- View analytics dashboard with charts
- Manage contractors and evaluators
- Audit log viewer

### Contractor Module
- Browse available tenders with search & filters
- Submit bids with proposals
- Track bid status and AI scores

### Evaluation Module
- 🤖 **AI Bid Scoring** — Multi-criteria weighted algorithm
- 🔍 **Fraud Detection** — Statistical anomaly detection
- 📊 **Smart Comparison** — Side-by-side with radar charts
- 🏆 **Final Selection** — Award tenders with confidence levels

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Seed Demo Data

```bash
cd server
npm run seed
```

### 3. Start Development

```bash
# Terminal 1: Start server
cd server
npm run dev

# Terminal 2: Start client
cd client
npm run dev
```

### 4. Open in Browser

- **Frontend:** http://localhost:5173
- **API:** http://localhost:5000

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bitflow.com | password123 |
| Contractor | alex@techsolutions.com | password123 |
| Evaluator | evaluator@bitflow.com | password123 |

## 📁 Project Structure

```
BitFlow/
├── client/          # React Frontend (Vite)
│   ├── src/
│   │   ├── api/          # Axios & API services
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Route-level pages
│   │   ├── routes/       # Route config
│   │   └── App.jsx
│   └── ...
│
├── server/          # Node.js Backend
│   ├── config/      # DB, JWT, Email config
│   ├── controllers/ # Route handlers
│   ├── middleware/   # Auth, RBAC, Upload, Error handling
│   ├── models/      # Mongoose schemas
│   ├── routes/      # Express routes
│   ├── services/    # Business logic & AI modules
│   │   └── ai/      # Scoring, fraud, comparison engines
│   ├── socket/      # Socket.IO handlers
│   ├── seed/        # Demo data script
│   └── server.js
└── README.md
```

## 🤖 AI Services

- **Bid Scoring**: Financial (30%) + Technical (35%) + Experience (20%) + Compliance (15%)
- **Fraud Detection**: Z-score analysis, timing anomalies, text similarity, collusion patterns
- **Vendor Evaluation**: Win rate, activity, profile completeness, historical reputation
- **Document Verification**: File validation, completeness checklist
- **Smart Comparison**: Comparison matrix, radar data, rankings, AI recommendation

---

Built with ❤️ using React, Express, MongoDB, and AI
