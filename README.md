# SLAWatch — IT Service Performance & SLA Analytics MIS

A full-stack MERN application for managing IT service requests, tracking Service Level Agreement (SLA) compliance, and identifying workflow bottlenecks across **Manager** and **Agent** roles.

**Live Demo:** [https://slawatch.onrender.com/login](https://slawatch.onrender.com/login)  
*(Hosted on Render's free tier; initial load may take 30–50 seconds while the server wakes.)*

## Demo Credentials
*(Replace with your seeded demo accounts, or remove this table if demo login is disabled.)*

| Role | Email | Password |
| :--- | :--- | :--- |
| **Manager** | `[manager-demo@example.com]` | `[ManagerDemoPassword]` |
| **Agent** | `[agent-demo@example.com]` | `[AgentDemoPassword]` |

## Key Engineering Highlights
- **Role-Based Access Control (RBAC):** Server-enforced **Manager** (all tickets, user accounts, SLA policies, archives) and **Agent** (assigned tickets, status updates, scoped analytics) permissions.
- **Audit-Safe MongoDB Transactions:** Ticket mutations and SLA policy edits record append-only `ticketEvents` and `policyChanges` documents atomically using MongoDB multi-document transactions.
- **Session & CSRF Security:** `HttpOnly` HS256 JWT cookies backed by a revocable `userSessions` MongoDB collection (with TTL cleanup), `X-CSRF-Token` validation, `bcryptjs` password hashing, and login rate limiting.
- **Decision-Ready Analytics & CSV Export:** 3/6/12-month cohort dashboards (inflow, SLA outcome breakdown, stage duration, backlog aging) backed by MongoDB aggregation pipelines and formula-injection-safe CSV exports (`GET /api/metrics/analytics.csv`).
- **Observability & Health Checks:** `X-Request-ID` correlation headers, sanitized JSON access logs, and `/health/live` + `/health/ready` endpoints.

## Tech Stack
- **Frontend:** React.js, TypeScript/JavaScript, Vite
- **Backend:** Node.js, Express.js, Zod validation
- **Database:** MongoDB Atlas (6 collections: `users`, `userSessions`, `tickets`, `ticketEvents`, `slaPolicies`, `policyChanges`)
- **Testing & Hosting:** Node test runner (53 unit tests + opt-in API smoke test), Render

## Local Setup

Requirements: **Node.js 20.19+**, **npm**, and a **MongoDB Atlas** cluster (or replica set for multi-document transactions).

```bash
git clone [https://github.com/javiyaabhi/slawatch-mern.git](https://github.com/javiyaabhi/slawatch-mern.git)
cd slawatch-mern
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
