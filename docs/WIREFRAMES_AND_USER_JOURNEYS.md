# SCCMS Wireframes & User Journey Maps

## 1. User Journey Maps (Mermaid Diagrams)

### 1.1 Citizen – Emergency SOS Journey

```mermaid
journey
    title Emergency SOS Flow
    section Initiate
      User sees SOS button: 5: Citizen
      Click SOS: 5: Citizen
      Select reason (health/safety/accident/fire): 5: Citizen
    section Submit
      Enter details if "Other": 4: Citizen
      System captures location: 5: System
      Confirm submission: 5: Citizen
    section Response
      SMS sent to department: 5: System
      Success + tracking ID shown: 5: Citizen
      Help dispatched: 5: Department
```

### 1.2 Citizen – General Complaint Journey

```mermaid
journey
    title General Complaint Flow
    section Login
      Navigate to Complaints: 5: Citizen
      Login via Aadhaar OTP: 4: Citizen
    section File
      Select category: 5: Citizen
      Pin location on map: 5: Citizen
      Add description + photo: 5: Citizen
      Submit: 5: Citizen
    section Wait
      Receive complaint ID: 5: Citizen
      48h timer starts: 5: System
    section Resolution
      Department responds: 5: Department
      Status notification: 5: Citizen
      If no response: Escalation to head: 5: System
```

### 1.3 Admin – Project Posting Journey

```mermaid
journey
    title Admin Project Posting
    section Create
      Admin logs in: 5: Admin
      Navigate to Projects: 5: Admin
      Create new project: 5: Admin
      Add title & description: 5: Admin
      Publish: 5: Admin
    section Monitor
      Citizens vote: 5: Citizens
      View aggregate results: 5: Admin
      Close project when done: 5: Admin
```

---

## 2. Wireframe Specifications

### 2.1 Login Page

**Layout:**
- Centered card (max-width: 400px)
- Logo at top
- Two tabs: "Citizen (Aadhaar)" | "Admin/Department"
- **Citizen tab**: Aadhaar number input → OTP request → OTP input → Verify
- **Admin tab**: Email + Password fields → Login
- Footer: "Need help?" link
- Accessibility: Labels, autocomplete, focus order

**States:**
- Loading (spinner)
- Error (inline message, red)
- Success (redirect to dashboard/home)

---

### 2.2 Homepage

**Header:**
- Logo left
- Nav: Home | Complaints | Projects | Events
- Prominent SOS button (red, always visible)
- Login/Profile right

**Hero:**
- Welcome message
- Three action cards: File Complaint | Emergency SOS | Projects & Events
- Quick stats strip

**Footer:**
- Contact | Privacy | Accessibility

---

### 2.3 SOS Modal/Dropdown

**Trigger:** SOS button click

**Content:**
- Title: "Report Emergency"
- Radio group: Health | Safety | Accident | Fire | Other
- If Other: Textarea for details
- Location display: "Using your current location" or manual address input
- Buttons: Cancel | Send SOS
- Short disclaimer: "Help will be notified immediately"

---

### 2.4 Complaint Form Page

**Sections:**
1. **Category** – Dropdown: Pothole, Drainage, Water Supply, Electricity, Building, Other
2. **Location** – Address input + "Pick on Map" button; map with marker
3. **Description** – Required textarea
4. **Photo** – Optional upload (max 3)
5. **Submit** – Primary button

**Validation:** Required fields before submit

---

### 2.5 Complaints List (My Complaints)

**Filters:** Status (All/Pending/Resolved), Date range
**Table/Cards:**
- ID, Category, Location, Status, Date
- Click to view details
- Status badge color-coded

---

### 2.6 Project Card

**Display:**
- Title
- Description (truncated)
- Vote counts: 👍 X | 👎 Y
- Vote buttons (if not voted) or "You voted: Like/Dislike"
- Admin: Edit/Close options

---

### 2.7 Event Create Form

**Fields:**
- Title
- Description
- Date, Time
- Location (text or map pin)
- Submit

---

## 3. Architecture Diagram (Mermaid)

```mermaid
flowchart TB
    subgraph Client
        Web[React Web App]
    end

    subgraph API
        Gateway[API Gateway]
        Auth[Auth Service]
        SOS[SOS Service]
        Complaints[Complaint Service]
        Projects[Project Service]
    end

    subgraph External
        Maps[Google Maps API]
        SMS[SMS Gateway]
    end

    subgraph Data
        PG[(PostgreSQL)]
        Redis[(Redis)]
    end

    Web --> Gateway
    Gateway --> Auth
    Gateway --> SOS
    Gateway --> Complaints
    Gateway --> Projects

    SOS --> Maps
    SOS --> SMS
    Complaints --> Maps
    Complaints --> SMS
    Auth --> PG
    SOS --> PG
    Complaints --> PG
    Projects --> PG
    Auth --> Redis
```

---

## 4. Data Flow – SOS Submission

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant M as Maps API
    participant S as SMS
    participant DB as Database

    U->>F: Click SOS, select reason
    F->>F: Get geolocation (browser)
    U->>F: Confirm
    F->>B: POST /api/sos {reason, lat, lng}
    B->>M: Reverse geocode (lat, lng)
    M-->>B: Address
    B->>DB: Insert sos_logs
    B->>S: Send SMS to department
    S-->>B: Sent
    B-->>F: {id, status}
    F-->>U: Success + tracking ID
```

---

## 5. Responsive Breakpoints

| Breakpoint | Width | Notes |
|------------|-------|-------|
| Mobile | < 640px | Single column, stacked nav, touch targets ≥ 44px |
| Tablet | 640–1024px | Two columns where appropriate |
| Desktop | > 1024px | Full layout |

---

## 6. Accessibility Checklist

- [ ] All form inputs have visible labels
- [ ] Focus outline visible (2px, high contrast)
- [ ] Color not sole indicator (icons + text for status)
- [ ] Skip to main content link
- [ ] Heading hierarchy (h1 → h2 → h3)
- [ ] Alt text for images
- [ ] ARIA live regions for dynamic updates (SOS confirmation)
- [ ] Keyboard accessible modals (trap focus, Esc to close)
