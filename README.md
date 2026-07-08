# ElderCare Connect - Resident Care & Wellness Management Platform

ElderCare Connect is a full-stack digital care management system built for old age homes to streamline resident daily medicines schedules, meal logs checking sheets, caretakers handover observations, and emergency contact lists, while providing a professional public-facing outreach and volunteering NGO portal.

Developed as a college **Societal Internship Project** to solve physical operational hazards observed in manual ledger tracking.

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **NPM** (v9 or higher)

### 2. Install Dependencies
Clone the repository and run the installation script in the root directory:
```bash
npm install --legacy-peer-deps
```
*(Note: `--legacy-peer-deps` is used to prevent peer dependency warnings under React 19 templates.)*

### 3. Environment Variables Setup
Create a `.env` file in the project root:
```env
# Supabase Database Integration (Optional for Live Mode)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```
*Note: If these variables are missing or empty, the application automatically boots in **Sandbox Mode (Mock Local Storage)** with initial database seed values, guaranteeing error-free offline demonstrations!*

### 4. Running Locally
Launch the Vite local development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### 5. Production Compilation Check
Compile the React-TypeScript single page application (SPA):
```bash
npm run build
```

---

## 📁 Project Directory Structure

```text
├── supabase/
│   └── migrations/              # PostgreSQL Database Init Schemas & Seeds
│       ├── 20260701000000_init_schema.sql
│       └── 20260701000001_seed_data.sql
├── src/
│   ├── components/
│   │   ├── layout/              # DashboardShell, Navbar, Sidebar, headers
│   │   ├── shared/              # SearchBar, StatCard, StatusBadge widgets
│   │   └── ui/                  # Atomic primitives: Button, Card, Input, Modals
│   ├── context/
│   │   └── AuthContext.tsx      # Sandbox auth credentials, roles, and modes wrapper
│   ├── hooks/
│   │   └── useSupabaseQuery.ts  # Generic CRUD database wrapper proxy hook
│   ├── lib/
│   │   ├── mockDb.ts            # Local Storage database wrapper with seeds
│   │   └── supabase.ts          # Supabase client instantiation
│   ├── pages/
│   │   ├── public/              # Outreach website pages: Home, Volunteer, Donate...
│   │   ├── dashboard/           # Caretaker panels: Overview, Checklist, Meals...
│   │   └── Login.tsx            # Authenticated staff login page
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces mapping to schema tables
│   ├── utils/
│   │   ├── date.ts              # Format helpers for timeslots & dates
│   │   └── validation.ts        # Zod validation schemas for forms
│   ├── App.tsx                  # Client router mapping
│   ├── main.tsx                 # App mount entrypoint
│   └── index.css                # Base stylesheet with Dark Mode variables overrides
├── index.html                   # HTML Entry template
├── vite.config.ts               # Vite bundler plugins and settings
└── tsconfig.json                # TS compiler configuration
```

---

## 🔐 Demo Credentials (Autofill Enabled)

To simplify live college presentations, the Login page contains direct **autofill buttons** to instantly populate role credentials:
- **Caretaker Role:** `staff@eldercare.org` / `staff123`
- **Administrator Role:** `admin@eldercare.org` / `admin123`
