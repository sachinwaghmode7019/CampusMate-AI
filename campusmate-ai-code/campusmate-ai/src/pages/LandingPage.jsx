import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Bot,
  BookOpen,
  CalendarCheck,
  FileText,
  Briefcase,
  ShieldAlert,
  Award,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Users,
  ShieldCheck,
  ClipboardCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/common/ThemeToggle';

const FEATURES = [
  {
    icon: ClipboardCheck,
    title: 'Daily Academic Assessment',
    desc: 'Timed university-grade MCQ examinations across Mathematics, C, Python, AIML, ML, and Aptitude with analytics.'
  },
  {
    icon: Bot,
    title: 'Multilingual AI Doubt Solver',
    desc: 'Step-by-step academic tutoring for Coding, Math, and Engineering in English, Hindi, and Marathi.'
  },
  {
    icon: CalendarCheck,
    title: 'Smart Attendance & Remarks',
    desc: 'Live subject-wise attendance tracking, faculty daily remarks, and automatic low-attendance alerts.'
  },
  {
    icon: BookOpen,
    title: 'E-Books & Digital Notes',
    desc: 'Department and semester-wise study material library with instant search and real PDF downloads.'
  },
  {
    icon: FileText,
    title: 'Previous Year Question Papers',
    desc: 'Preview and download past end-sem and mid-sem question papers organized by year and subject.'
  },
  {
    icon: Briefcase,
    title: 'Placement Records & Prep',
    desc: 'Interactive CTC analytics, company-wise placement history, and structured interview prep sheets.'
  },
  {
    icon: MessageSquare,
    title: 'Direct Teacher Contact',
    desc: 'Reach faculty members directly, submit subject doubts, and track reply status in one thread.'
  },
  {
    icon: ShieldAlert,
    title: 'Confidential Complaints',
    desc: 'Privacy-protected grievance system accessible strictly to the submitting student and Admin.'
  },
  {
    icon: Award,
    title: 'Semester Marksheets & CGPA',
    desc: 'Clean digital marksheets with subject-wise internal/external scores, grades, SGPA, and CGPA.'
  }
];

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardPath = user ? `/${user.role}` : '/login';

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 relative overflow-hidden">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[46rem] rounded-full bg-purple-600/20 blur-[130px]" />
        <div className="absolute top-1/2 -right-32 h-80 w-80 rounded-full bg-indigo-600/15 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-10 border-b border-slate-800/80 bg-navy-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-purple-900/40">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">CampusMate</span>
              <span className="ml-1 text-sm font-semibold text-purple-400">AI</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <Link to={dashboardPath} className="btn-primary">
                Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary hidden sm:inline-flex">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-medium text-purple-300 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          Smart College Management & AI Student Support Portal
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl leading-tight">
          One Unified Portal for{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Students, Faculty & Campus Admins
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base text-slate-300 sm:text-lg leading-relaxed">
          Track real-time attendance, access E-Notes & PYQs, explore placement analytics, resolve doubts in
          English, Hindi, or Marathi with AI, and manage academics with strict role-based security.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link to={user ? dashboardPath : '/login'} className="btn-primary px-6 py-3 text-base">
            {user ? 'Go to Dashboard' : 'Launch Portal & Demo'}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/register" className="btn-secondary px-6 py-3 text-base">
            Create Student / Faculty Account
          </Link>
        </div>

        {/* Role Highlights */}
        <div className="mt-16 grid gap-5 sm:grid-cols-3 text-left">
          <div className="glass-card-hover p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 border border-purple-500/30 mb-4">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Student Portal</h3>
            <p className="mt-1.5 text-sm text-slate-400">
              Attendance warnings, marksheets, PYQs, placements, teacher messaging, confidential complaints, and AI Tutor.
            </p>
          </div>
          <div className="glass-card-hover p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-4">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Faculty Portal</h3>
            <p className="mt-1.5 text-sm text-slate-400">
              Mark daily attendance with remarks, upload notes & PYQs, reply to student doubts, and publish semester marks.
            </p>
          </div>
          <div className="glass-card-hover p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Admin Command Center</h3>
            <p className="mt-1.5 text-sm text-slate-400">
              Manage accounts, departments, subjects, placements, college analytics, and confidential faculty complaints.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Everything Your Campus Needs</h2>
          <p className="mt-2 text-sm text-slate-400">Designed for speed, clarity, and real-world academic workflows.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card-hover p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3.5">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-white">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-navy-950/90 py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>CampusMate AI — Built with React, Vite, Tailwind CSS, Firebase & Vercel</span>
          </div>
          <span>Role-Based Access Control • Confidential Grievance Protection</span>
        </div>
      </footer>
    </div>
  );
}
