# Smart City Complaint Management System (SCCMS)

A comprehensive platform for citizens to report infrastructure issues, request emergency assistance, and participate in civic decision-making.

## Features

- **User Authentication** – Secure login for citizens (Aadhaar) and administrators
- **Emergency SOS** – One-click emergency reporting with location capture
- **General Complaints** – Report potholes, drainage, water, electricity issues with map pinning
- **Project Feedback** – Vote on upcoming projects and policies
- **Event Sharing** – Share community events
- **48h Response** – Auto-escalation if departments don't respond in time

## Project Structure

```
hackathon/
├── frontend/          # React + TypeScript app
├── backend/           # Node.js + Express API
├── database/          # PostgreSQL schema & migrations
├── docs/              # Design docs, wireframes
├── DESIGN_DOCUMENT.md # Full design specification
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis (optional, for sessions)

### Setup

1. **Database**
   ```bash
   createdb sccms
   psql sccms -f database/schema.sql
   ```

2. **Backend**
   ```bash
   cd backend && npm install && cp .env.example .env
   npm run dev
   ```

3. **Frontend**
   ```bash
   cd frontend && npm install && cp .env.example .env
   npm run dev
   ```

4. Open http://localhost:3000

### Environment Variables

See `.env.example` in each folder for required variables (e.g., `DATABASE_URL`, `GOOGLE_MAPS_API_KEY`, `JWT_SECRET`).

## Documentation

- [DESIGN_DOCUMENT.md](./DESIGN_DOCUMENT.md) – Architecture, tech stack, security
- [docs/WIREFRAMES_AND_USER_JOURNEYS.md](./docs/WIREFRAMES_AND_USER_JOURNEYS.md) – Wireframes, user flows, Mermaid diagrams
- [database/schema.sql](./database/schema.sql) – Database schema

## License

MIT
