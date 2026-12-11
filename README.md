# SLAWatch — IT Service Performance & SLA Analytics MIS

A full-stack MERN application for managing IT service requests, tracking Service Level Agreement (SLA) compliance, and identifying workflow bottlenecks across **Manager** and **Agent** roles.

**Live Demo:** [https://slawatch.onrender.com/login](https://slawatch.onrender.com/login)  
*(Hosted on Render's free tier; initial load may take 30–50 seconds while the server wakes.)*

## Key Engineering Highlights
- **Role-Based Access Control (RBAC):** Server-enforced **Manager** (all tickets, user accounts, SLA policies, archives) and **Agent** (assigned tickets, status updates, scoped analytics) permissions.
- **Audit-Safe MongoDB Transactions:** Ticket mutations and SLA policy edits record append-only `ticketEvents` and `policyChanges` documents atomically using MongoDB multi-document transactions.
- **Session & CSRF Security:** `HttpOnly` HS256 JWT cookies backed by a revocable `userSessions` MongoDB collection, `X-CSRF-Token` validation, `bcryptjs` hashing, and login rate limiting.
- **Analytics & CSV Export:** 3/6/12-month cohort dashboards backed by MongoDB aggregation pipelines and formula-safe CSV exports (`/api/metrics/analytics.csv`).
- **Observability:** `X-Request-ID` correlation headers, structured JSON logs, and `/health/live` + `/health/ready` checks.

## Tech Stack
- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js, Zod validation
- **Database:** MongoDB Atlas (6 collections: `users`, `userSessions`, `tickets`, `ticketEvents`, `slaPolicies`, `policyChanges`)
- **Testing & Hosting:** Node test runner (53 unit tests + API smoke test), Render

## Local Setup

Requirements: **Node.js 20.19+**, **npm**, and a **MongoDB Atlas** cluster.

```bash
git clone https://github.com/javiyaabhi/slawatch-mern.git
cd slawatch-mern
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` with your `MONGO_URI`, a 32+ character `JWT_SECRET`, `CLIENT_ORIGIN=http://localhost:5173`, and `SEED_MANAGER_EMAIL` / `SEED_MANAGER_PASSWORD` / `SEED_MANAGER_NAME`.

```bash
npm run seed:manager
npm run dev
```

Frontend runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## Tests & Build

```bash
npm test
npm run build
```

## Documentation
- `docs/SYSTEM_DESIGN.md` — Architecture, ER diagram, and endpoint contracts
- `docs/SECURITY.md` — Threat model, session/CSRF controls, and hardening notes
- `docs/QA.md` — Test scenarios and release checklist

## Author

**Abhi Javiya** — [LinkedIn](https://www.linkedin.com/in/abhi-javiya-4610b7270/) · [GitHub](https://github.com/javiyaabhi) · [LeetCode](https://leetcode.com/u/abhijaviya/)
