# Smart City Complaint Management System (SCCMS)
## Comprehensive Design Document

---

## 1. Executive Summary

The Smart City Complaint Management System (SCCMS) is a full-stack web application designed to bridge citizens and municipal authorities. It enables citizens to report infrastructure issues, request emergency assistance, participate in civic decision-making, and engage with community events—all through a unified, accessible platform.

---

## 2. Technology Stack Recommendation

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend** | React.js + TypeScript | Component-based architecture, strong typing, vast ecosystem, excellent for complex UIs |
| **State Management** | Redux Toolkit / Zustand | Predictable state for complaints, auth, and real-time updates |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid development, accessibility built-in, consistent design system |
| **Backend** | Node.js + Express.js | JavaScript full-stack, async I/O for high concurrency, rich middleware |
| **Database** | PostgreSQL | ACID compliance, relational integrity, JSON support for flexible fields |
| **Cache** | Redis | Session management, rate limiting, real-time notification queues |
| **Maps** | Google Maps Platform API | Geocoding, reverse geocoding, place autocomplete |
| **SMS** | Twilio / AWS SNS | Reliable SMS delivery for department notifications |
| **Auth** | JWT + OAuth 2.0 | Stateless auth; Aadhaar eKYC via government-approved vendors |
| **Deployment** | Docker + AWS / Azure | Containerization for consistency; cloud for scalability |

---

## 3. System Architecture

### 3.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Web App   │  │  Admin      │  │  Mobile     │  │  Accessibility      │ │
│  │   (React)   │  │  Dashboard  │  │  Responsive │  │  (Screen Reader)    │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
└─────────┼────────────────┼────────────────┼────────────────────┼────────────┘
          │                │                │                    │
          └────────────────┴────────────────┴────────────────────┘
                                    │
                           HTTPS / REST API
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────┐
│                           API GATEWAY LAYER                                  │
│  ┌────────────────────────────────┼─────────────────────────────────────┐   │
│  │  Rate Limiting │ Auth Middleware │ Request Validation │ CORS          │   │
│  └────────────────────────────────┼─────────────────────────────────────┘   │
└───────────────────────────────────┼─────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────┐
│                           APPLICATION LAYER                                  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐    │
│  │ Auth Service │ │ SOS Service  │ │  Complaint   │ │  Project/Event   │    │
│  │              │ │              │ │   Service    │ │    Service       │    │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └────────┬─────────┘    │
└─────────┼────────────────┼────────────────┼──────────────────┼──────────────┘
          │                │                │                  │
┌─────────┼────────────────┼────────────────┼──────────────────┼──────────────┐
│         │         INTEGRATION LAYER        │                  │              │
│  ┌──────┴───────┐ ┌──────┴───────┐ ┌──────┴───────┐ ┌────────┴────────┐     │
│  │ Google Maps  │ │ SMS Gateway  │ │   Email      │ │   Push Notif    │     │
│  │     API      │ │  (Twilio)    │ │  Service     │ │   (Web Push)    │     │
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────┐
│                            DATA LAYER                                        │
│  ┌────────────────────────────────┼─────────────────────────────────────┐   │
│  │  PostgreSQL  │  Redis (Cache)  │  File Storage (S3) for attachments  │   │
│  └────────────────────────────────┴─────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Component Interaction Flow

- **SOS Flow**: User → SOS Button → Dropdown → Submit → Backend validates & geolocates → SMS to relevant department → DB record
- **Complaint Flow**: User → Select category → Pin location → Upload photos (optional) → Submit → SMS to department → 48h timer starts → Escalation if unresolved
- **Project Feedback**: Admin posts → User sees → Vote (like/dislike) → Aggregated results visible to admin

---

## 4. Database Schema

### 4.1 Entity-Relationship Overview

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │       │  complaints │       │ departments │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │───┐   │ id (PK)     │   ┌───│ id (PK)     │
│ aadhaar_id  │   │   │ user_id(FK) │   │   │ name        │
│ name        │   └───│ dept_id(FK) │───┘   │ contact     │
│ phone       │       │ category    │       │ head_id     │
│ email       │       │ location    │       └─────────────┘
│ role        │       │ status      │
└─────────────┘       │ created_at  │       ┌─────────────┐
                      └─────────────┘       │   sos_logs  │
                                            ├─────────────┤
┌─────────────┐       ┌─────────────┐       │ id (PK)     │
│  projects   │       │   events    │       │ user_id(FK) │
├─────────────┤       ├─────────────┤       │ reason      │
│ id (PK)     │       │ id (PK)     │       │ location    │
│ title       │       │ title       │       │ status      │
│ description │       │ user_id(FK) │       └─────────────┘
│ votes_like  │       │ datetime    │
│ votes_dislike│      │ location    │
└─────────────┘       └─────────────┘
```

### 4.2 Table Definitions

| Table | Key Fields | Purpose |
|-------|------------|---------|
| **users** | id, aadhaar_hash, name, phone, email, role, created_at | User profiles; Aadhaar stored as hash only |
| **departments** | id, name, contact_phone, head_user_id, category_mapping | Municipal departments |
| **complaints** | id, user_id, dept_id, category, title, description, lat, lng, status, created_at | General complaints |
| **complaint_escalations** | id, complaint_id, escalated_at, escalated_to | 48h breach escalations |
| **sos_logs** | id, user_id, reason, details, lat, lng, status, created_at | Emergency SOS records |
| **projects** | id, title, description, admin_id, posted_at | Policy/project postings |
| **project_votes** | project_id, user_id, vote (1/-1) | User votes on projects |
| **events** | id, title, description, user_id, event_date, location | Community events |
| **notifications** | id, user_id, type, message, read_at | In-app notifications |
| **audit_logs** | id, user_id, action, entity_type, entity_id, timestamp | Security audit trail |

---

## 5. User Journey Maps

### 5.1 Citizen – Emergency SOS

```
[Start] → Click SOS → Select reason (health/safety/accident/fire/other)
    → Enter details (if Other) → [System gets location via Maps API]
    → Confirm submission → [Backend sends SMS to department]
    → Success message + tracking ID → [End]
```

**Pain points addressed**: Single click from homepage, clear reason selection, automatic location capture.

### 5.2 Citizen – General Complaint

```
[Start] → Login (Aadhaar/OTP) → Navigate to Complaints → Select category
    → Pin location on map → Add description + optional photo
    → Submit → Receive complaint ID → [48h timer starts]
    → [If resolved] Status update notification
    → [If not resolved] Auto-escalation → [End]
```

### 5.3 Administrator – Manage Complaints

```
[Start] → Admin login → Dashboard (complaints by status/dept)
    → View complaint details → Assign/Respond
    → Mark resolved → [System notifies user]
    → [End]
```

### 5.4 Citizen – Project Feedback

```
[Start] → Browse Projects → Read description → Vote (like/dislike)
    → See aggregate results → [End]
```

---

## 6. Wireframes & UI Structure

### 6.1 Homepage (Citizen)

```
┌──────────────────────────────────────────────────────────────────┐
│  [Logo]  SCCMS          Home | Complaints | Projects | Events    │
│                                    [SOS 🚨]  [Login/Profile]     │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Welcome to Smart City Complaint Management                     │
│   Report issues, get help, shape your city.                      │
│                                                                  │
│   ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │
│   │  File a     │ │  Emergency  │ │  Projects   │               │
│   │  Complaint  │ │     SOS     │ │  & Events   │               │
│   └─────────────┘ └─────────────┘ └─────────────┘               │
│                                                                  │
│   Quick Stats: X complaints resolved | Y projects open           │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### 6.2 SOS Button – Expanded Dropdown

```
┌────────────────────────┐
│  Emergency Reason      │
├────────────────────────┤
│  ○ Health Emergency    │
│  ○ Safety Threat       │
│  ○ Accident            │
│  ○ Fire                │
│  ○ Other               │
│     ┌─────────────────┐│
│     │ Additional info ││
│     └─────────────────┘│
├────────────────────────┤
│  [Cancel]  [Send SOS]  │
└────────────────────────┘
```

### 6.3 Complaint Form

```
┌──────────────────────────────────────────────────────────────────┐
│  New Complaint                                                    │
├──────────────────────────────────────────────────────────────────┤
│  Category: [Dropdown: Pothole | Drainage | Water | Electricity |  │
│             Building | Other]                                      │
│                                                                  │
│  Location: [________________] [Pick on Map 🗺️]                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                    [Google Map]                             │  │
│  │                    📍 Pinned location                       │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Description: [Text area]                                         │
│  Attach photo: [Upload]                                           │
│                                                                  │
│  [Submit Complaint]                                               │
└──────────────────────────────────────────────────────────────────┘
```

### 6.4 Project Voting Card

```
┌────────────────────────────────────────────────────┐
│  Road Widening - Main Street                       │
│  Description: Planned expansion to 4 lanes...      │
│                                                    │
│  👍 1,234  👎 89     [You voted: Like]             │
└────────────────────────────────────────────────────┘
```

---

## 7. API Design Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/auth/login | Login (Aadhaar OTP or credential) |
| POST | /api/auth/verify-otp | Verify OTP for Aadhaar flow |
| POST | /api/sos | Submit SOS (reason, details, location) |
| GET | /api/sos/:id | Get SOS status |
| POST | /api/complaints | Create complaint |
| GET | /api/complaints | List complaints (filtered) |
| PATCH | /api/complaints/:id | Update status (admin) |
| POST | /api/projects | Create project (admin) |
| POST | /api/projects/:id/vote | Vote on project |
| GET | /api/events | List events |
| POST | /api/events | Create event (user) |
| GET | /api/maps/geocode | Geocode address |
| POST | /api/maps/reverse-geocode | Reverse geocode lat/lng |

---

## 8. Security Considerations

- **Aadhaar**: Use government-approved eKYC vendors; never store raw Aadhaar numbers; store only hashed reference.
- **Data encryption**: TLS 1.3 in transit; encryption at rest for DB and file storage.
- **Role-based access**: Strict separation between citizen, department, and admin roles.
- **Rate limiting**: Per-user and per-IP limits to prevent abuse.
- **Audit logging**: All sensitive actions logged for compliance.
- **Input validation**: Sanitize all inputs; use parameterized queries to prevent SQL injection.
- **CORS**: Restrict origins to known frontend domains.

---

## 9. Accessibility Features

- **WCAG 2.1 AA** compliance target
- Semantic HTML, ARIA labels where needed
- Keyboard navigation for all actions
- Sufficient color contrast (4.5:1 for text)
- Screen reader announcements for status changes
- Focus management in modals and dropdowns
- Skip-to-content link
- Resizable text (up to 200% without loss of function)

---

## 10. Testing Strategy

| Type | Approach |
|------|----------|
| **Unit** | Jest (frontend), Mocha/Vitest (backend); >80% coverage for services |
| **Integration** | API tests with Supertest; DB in Docker |
| **E2E** | Playwright/Cypress; critical flows (login, SOS, complaint) |
| **Performance** | k6 or Artillery; load test 1000 concurrent users |
| **Security** | OWASP ZAP scan; dependency audit (npm audit) |
| **Usability** | User testing with citizens; accessibility audit (axe-core) |

---

## 11. Deployment Guidelines

### 11.1 Cloud Platform (AWS Example)

- **Frontend**: S3 + CloudFront (static hosting + CDN)
- **Backend**: ECS Fargate or Lambda + API Gateway
- **Database**: RDS PostgreSQL (Multi-AZ)
- **Cache**: ElastiCache Redis
- **SMS**: SNS or Twilio
- **CI/CD**: GitHub Actions → Build → Test → Deploy to staging → Manual promote to prod

### 11.2 Docker Compose (Development)

```yaml
services:
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      DATABASE_URL: postgresql://...
      REDIS_URL: redis://...
  postgres:
    image: postgres:15
    volumes: [pgdata:/var/lib/postgresql/data]
  redis:
    image: redis:7-alpine
```

### 11.3 Environment Variables

- `DATABASE_URL`, `REDIS_URL`
- `JWT_SECRET`, `AADHAAR_EKYC_CLIENT_ID` (from vendor)
- `GOOGLE_MAPS_API_KEY`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`
- `SENTRY_DSN` (error tracking)

---

## 12. Project Structure (Recommended)

```
sccms/
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── utils/
│   └── package.json
├── backend/                  # Node/Express
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── models/
│   └── package.json
├── database/
│   ├── migrations/
│   └── seeds/
├── docker-compose.yml
├── DESIGN_DOCUMENT.md
└── README.md
```

---

## 13. Milestones & Timeline

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| 1. Setup | 1 week | Repo, DB schema, auth flow |
| 2. Core | 2 weeks | SOS, Complaints, notifications |
| 3. Extended | 1.5 weeks | Projects, events, voting |
| 4. Polish | 1 week | UI/UX, accessibility, testing |
| 5. Deploy | 1 week | Staging, prod, monitoring |

---

*Document Version: 1.0 | Last Updated: February 2025*
