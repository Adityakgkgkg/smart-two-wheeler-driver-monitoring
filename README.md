# 🛡️ DriveGuard — Smart Two-Wheeler Driver Behavior Monitoring System

> AI-powered driver behavior monitoring for two-wheelers. Track driving patterns, detect violations in real-time, and improve fleet safety.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🏍️ Driver App
- **Live Trip Monitoring** — Real-time sensor simulation (speed, accelerometer, gyroscope)
- **Violation Detection** — Threshold-based detection of overspeeding, harsh braking, sudden acceleration, sharp turns
- **Dynamic DriveScore** — Score updates live during trips with penalty tracking
- **Trip History** — View past trips with detailed scores and violation logs
- **Real-time Alerts** — Toast notifications on each violation

### 🏢 Organization Dashboard
- **Fleet Overview** — Total drivers, average fleet score, violation counts
- **Driver Management** — Search, filter, and view detailed driver profiles
- **Leaderboard** — Driver rankings based on DriveScore
- **Analytics** — Weekly trends with interactive charts

### 🏛️ RTO Dashboard
- **Command Center** — Region-wide safety analytics
- **Organization Monitoring** — Compare safety scores across organizations
- **At-Risk Drivers** — Identify and track dangerous drivers
- **Reports** — Monthly trend analysis with charts

---

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-username/smart-driver-monitoring.git
cd smart-driver-monitoring

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# http://localhost:3000
```

---

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| 🏍️ Driver | `driver@test.com` | `123456` |
| 🏢 Org Admin | `org@test.com` | `123456` |
| 🏛️ RTO Admin | `rto@test.com` | `123456` |

---

## 📊 DriveScore Logic

| Violation | Penalty | Threshold |
|-----------|---------|-----------|
| Overspeeding | -10 pts | > 60 km/h |
| Harsh Braking | -15 pts | < -6.0 m/s² |
| Sudden Acceleration | -10 pts | > 5.0 m/s² |
| Sharp Turn | -10 pts | > 120°/s |

**Safety Levels:**
- 🟢 **80–100** — Safe
- 🟡 **50–79** — Moderate
- 🔴 **0–49** — High Risk

---

## 🏗️ Architecture

```
src/
├── app/                    # Next.js App Router pages
│   ├── login/              # Authentication
│   ├── driver/             # Driver app (dashboard, trip, history)
│   ├── org/                # Org dashboard (drivers, leaderboard, analytics)
│   └── rto/                # RTO dashboard (orgs, reports)
├── components/
│   ├── ui/                 # Reusable components (StatCard, ScoreGauge)
│   └── layout/             # Layout components (Sidebar)
├── contexts/               # React Context (Auth)
├── data/                   # Mock datasets (users, orgs, trips)
├── lib/                    # Utilities & sensor simulator
├── services/
│   ├── api/                # Simulated API layer
│   └── mock/               # Mock service implementations
└── types/                  # TypeScript type definitions
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | react-hot-toast |
| State | React Context + localStorage |

---

## 📝 License

MIT © 2025 DriveGuard
