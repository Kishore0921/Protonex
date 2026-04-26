# VantEdge — Adaptive Education System

> **Detect → Generate → Solve → Prove → Improve**
> 
> Education that automatically adapts to real-world needs.

## 🎯 What is VantEdge?

VantEdge analyzes university syllabi against real-world industry skill requirements, identifies critical gaps, generates practical challenges to bridge them, and produces verified proof of skill acquisition.

**SDG Alignment:** SDG 4 (Quality Education) · SDG 8 (Decent Work) · SDG 9 (Innovation & Infrastructure)

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local via Compass or Atlas)
- OpenAI API key

### 1. Backend Setup
```bash
cd server
npm install
# Edit .env with your OPENAI_API_KEY and MONGO_URI
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 3. Open in Browser
Navigate to `http://localhost:5173`

## 🎮 Demo Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+D` | Auto-fill sample syllabus and trigger analysis |
| `Ctrl+Shift+S` | Load pre-typed solution in the code editor |

## 🏗️ Tech Stack

- **Frontend:** React + Tailwind CSS v4 + Framer Motion
- **Backend:** Node.js (Express 5)
- **AI:** OpenAI GPT-4o (JSON mode)
- **Database:** MongoDB (Mongoose)

## 📁 Project Structure

```
Protonex/
├── client/                  # React SPA
│   ├── src/
│   │   ├── components/      # Header, ThinkingOverlay
│   │   ├── stages/          # Upload, Detect, Generate, Solve, Prove
│   │   ├── context/         # StageContext (global state)
│   │   └── utils/           # API client
│   └── index.html
├── server/                  # Express API
│   ├── routes/              # session, detect, generate, evaluate
│   ├── services/            # OpenAI wrapper, prompt templates
│   ├── models/              # Mongoose Session schema
│   └── data/                # Static datasets & fallback responses
└── README.md
```

## 🛡️ Fallback System

If the OpenAI API is unavailable or slow during demo, the system automatically serves pre-cached responses from `server/data/fallback_responses.json`. The demo will never fail.

---

Built for IEEE National Hackathon — Open Innovation Track
