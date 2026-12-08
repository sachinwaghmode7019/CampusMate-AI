# CampusMate AI — Smart College Management & Student Support Portal

**CampusMate AI** is a modern, lightweight, role-based college portal built with **React + Vite**, **Tailwind CSS**, **Firebase Auth & Firestore**, **Lucide Icons**, and a **serverless AI Doubt Solver** ready for **Vercel** deployment.

It ships with two seamless modes:
1. **Firebase + Live AI Mode** (when environment variables are configured).
2. **Instant Demo Mode** (out-of-the-box local persistence + clearly labelled Demo AI Tutor so judges and testers can evaluate every feature immediately without setup).

---

## Key Features by Role

### 1. Student Dashboard (`/student`)
- **Overview & Alerts**: Attendance percentage, CGPA, pending teacher doubts, and automatic low-attendance warnings when below the college threshold (default 75%).
- **Direct Teacher Contact**: Searchable faculty directory (department, subjects, contact info, office hours), doubt submission form, and reply status tracking (`Pending` / `Replied`).
- **E-Books & E-Notes**: Subject-wise study materials filterable by department, semester, and format, with an in-app reader modal and downloadable PDF generation.
- **Daily Attendance & Remarks**: Overall and subject-wise attendance bars/charts, plus daily attendance logs with faculty remarks.
- **Previous Year Question Papers**: Filter by department, semester, subject, and year; preview exam papers and download PDFs.
- **Previous Year Placement Records**: Company-wise placement history, interactive SVG charts (Top Packages & Department Offers), and downloadable Interview Preparation sheets.
- **Confidential Faculty Complaint System**: Submit grievances with optional supporting file metadata and track status (`Pending`, `Under Review`, `Resolved`). **Faculty accounts cannot access complaints.**
- **AI Doubt Solver**: Multilingual academic chatbot (**English**, **Hindi**, **Marathi**) supporting Programming, Mathematics, Engineering, and General subjects with per-student saved history. Uses `/api/ai-doubt` when configured, or falls back to a clearly labelled **Demo AI Mode**.
- **Semester Marks & Results**: Marksheet-style interface with semester switching, internal/external marks, grades, SGPA, cumulative CGPA, and PDF marksheet download.

### 2. Faculty Dashboard (`/faculty`)
- View assigned students and inspect individual attendance/CGPA profiles.
- Mark daily attendance (`Present` / `Absent`) with daily student remarks.
- Upload E-Books, E-Notes, and Previous Year Question Papers.
- Reply to student doubts and messages in a dedicated inbox.
- Enter and update semester marks with automatic grade & SGPA computation.

### 3. Admin Dashboard (`/admin`)
- College analytics & statistics with interactive SVG charts.
- Manage student and faculty accounts (create, edit, activate/deactivate, delete).
- Manage departments, subjects, and semesters.
- Audit and update college-wide attendance records and minimum attendance policy (%).
- Manage study materials, question papers, placement records, and semester results.
- Review and resolve **Confidential Faculty Complaints** with privacy masking and official resolution notes.

---

## Project Structure

```text
campusmate-ai/
├── api/
│   └── ai-doubt.js               # Vercel serverless proxy for Gemini AI (keeps API key secret)
├── src/
│   ├── components/common/        # ProtectedRoute, SvgCharts, UIPrimitives
│   ├── context/                  # AuthContext, ToastContext
│   ├── data/                     # Initial sample college dataset (demoData.js)
│   ├── firebase/                 # Modular Firebase initialization (config.js)
│   ├── hooks/                    # Reactive data hook (useCampusData.js)
│   ├── layouts/                  # Responsive sidebar + navbar DashboardLayout
│   ├── pages/
│   │   ├── student/              # All 9 Student Portal modules
│   │   ├── faculty/              # All 7 Faculty Portal modules
│   │   ├── admin/                # All 8 Admin Command Center modules
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── services/                 # storageService.js (Firestore + Local Demo) & aiService.js
│   ├── styles/                   # Tailwind CSS setup (index.css)
│   └── utils/                    # validators.js & dependency-free pdfGenerator.js
├── firestore.rules               # Role-based Firestore security rules
├── vercel.json                   # Vercel SPA + serverless routing
├── .env.example                  # Environment variables template
└── package.json
```

---

## Local Installation & Running

1. **Prerequisites**: Install **Node.js 18+** (`https://nodejs.org/`) and **Git**.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   npm run preview
   ```

> **Note**: Without `.env` variables, CampusMate AI runs in **Demo Mode** with 1-click sign-in buttons for Student, Faculty, and Admin on `/login`.

---

## Firebase Setup Instructions

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Cloud Firestore** database.
4. Copy the security rules from `firestore.rules` into **Firestore → Rules** and publish them.
5. In **Project Settings → Your Apps → Web App**, copy the Firebase config values into a local `.env` file (never commit `.env`):
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
6. Optional: Sign in as Admin and click **"Seed Firestore Demo Data"** on the Admin Overview page to populate initial sample collections.

---

## AI API Setup (Secure Server-Side Proxy)

**Never** prefix your AI API key with `VITE_`, because Vite bundles `VITE_*` variables into public browser JavaScript.

Instead, `api/ai-doubt.js` runs as a **Vercel Serverless Function** and reads:
- `GEMINI_API_KEY` (get one from [Google AI Studio](https://aistudio.google.com/))
- `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)

If `GEMINI_API_KEY` is not set, `/api/ai-doubt` safely tells the frontend to use **Demo AI Mode** with a visible badge.

---

## GitHub Upload Instructions (Repository < 10 MB)

This repository is engineered with zero heavy binary assets, custom SVG charts, and a pure-JS PDF generator so the entire source tree stays well under 1 MB.

1. Ensure `.gitignore` is intact (excludes `node_modules/`, `dist/`, and `.env`).
2. Initialize and push:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: CampusMate AI portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/campusmate-ai.git
   git push -u origin main
   ```

---

## Vercel Deployment Instructions

1. Push your repository to GitHub (excluding `node_modules` and `.env`).
2. Log in to [Vercel](https://vercel.com/) → **Add New Project** → Import your GitHub repository.
3. Framework Preset will auto-detect **Vite** (`npm run build`, output directory `dist`).
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` (server-side AI key)
   - `GEMINI_MODEL` (`gemini-2.5-flash`)
   - All `VITE_FIREBASE_*` keys (if using live Firebase)
5. Click **Deploy**. Your React SPA and `/api/ai-doubt` serverless function will go live together.
