# PhysicsLab.uz

AI-Powered Virtual Physics Laboratory — Build. Experiment. Understand.

Build real physics experiments in your browser. Test circuits, understand what happens, and get intelligent feedback from AI.

---

## Overview

PhysicsLab.uz is a production-quality, full-stack web application that provides an interactive virtual physics laboratory. Students place circuit components on an SVG canvas, connect them, and receive real-time physics feedback from a deterministic engine — with optional AI analysis from GPT-4o.

**Stack**: Next.js 16 · TypeScript · Tailwind CSS v4 · MongoDB · Mongoose · OpenAI · tscircuit · shadcn/ui · jose · bcryptjs · React Hook Form · Zod

---

## Architecture

```
app/                    Next.js App Router pages and API routes
├── (landing)/          Marketing landing page
├── login/              Authentication: sign in
├── register/           Authentication: create account
├── lab/                Full-screen circuit laboratory
└── api/
    ├── auth/           Register, login, logout, me
    ├── circuits/       Save, list, load, delete circuits
    └── ai/             AI circuit analysis

components/
├── brand/              Logo component
├── landing/            Hero, Features, AI section, Experiments, CTA, Footer
├── layout/             Navbar
├── auth/               Login and Register forms
├── circuit/            CircuitCanvas, CircuitSymbol, TSCircuitBoard
├── ai/                 AI panel
└── lab/                LabShell, LabHeader, ComponentToolbar, ExperimentPanel

lib/
├── mongodb.ts          Mongoose connection (singleton, cached)
├── auth.ts             JWT session management (jose, httpOnly cookies)
├── openai.ts           OpenAI client + prompts + schema
└── circuit/
    ├── engine.ts       Deterministic physics engine (Union-Find + DFS)
    └── experiments.ts  Lab experiment definitions

models/                 Mongoose schemas: User, Circuit
types/                  TypeScript interfaces: auth, circuit, ai
hooks/                  useAuth, useCircuits
```

**Physics layer**: Deterministic TypeScript engine using Union-Find for net analysis, graph DFS for path finding, and simplified component models. **AI never calculates physics** — it only interprets the engine's output.

**tscircuit**: Used as the electronics representation layer. Circuit symbols use the `schematic-symbols` library from the tscircuit ecosystem.

---

## Requirements

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (for AI analysis)

---

## Installation

```bash
npm install
```

---

## Environment Variables

```bash
cp .env.example .env.local
```

```env
MONGODB_URI=mongodb://localhost:27017/physicslab
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_APP_URL=http://localhost:3000
SESSION_SECRET=your-secret-key-min-32-chars
```

---

## MongoDB Setup

```bash
# Docker
docker run -d -p 27017:27017 --name physicslab-mongo mongo:7
```

Or use MongoDB Atlas for production.

---

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Production Build

```bash
npm run build
npm run start
```

---

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## AI Integration

AI analysis sends structured circuit data + physics engine results to GPT-4o. The AI never recalculates measurements — it interprets the deterministic engine output and provides educational feedback.

Rate limiting: 20 requests per minute per user.

---

## tscircuit Integration

`components/circuit/TSCircuitBoard.tsx` uses the `schematic-symbols` library (tscircuit ecosystem) for standardized IEC/IEEE circuit symbol rendering. The interactive canvas uses custom SVG with these symbols.
