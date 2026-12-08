import { useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Database,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeToggle from '../components/common/ThemeToggle';
import NotificationBell from '../components/common/NotificationBell';

export default function DashboardLayout({ navItems = [], roleLabel = 'Portal', children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('Signed out safely.', 'info');
    navigate('/login');
  };

  const roleBadgeStyles =
    user?.role === 'admin'
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : user?.role === 'faculty'
      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
      : 'bg-purple-500/15 text-purple-300 border-purple-500/30';

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/80">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-purple-900/40">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">CampusMate</span>
            <span className="ml-1 text-xs font-semibold text-purple-400">AI</span>
            <p className="text-[11px] text-slate-400 leading-none mt-0.5">{roleLabel}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Mode Badge */}
      <div className="px-4 pt-4">
        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
            isFirebaseConfigured
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          }`}
        >
          <Database className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-medium">
            {isFirebaseConfigured ? 'Firebase Live Sync' : 'Demo Mode (Local Persist)'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white shadow-md shadow-purple-950/50'
                    : 'text-slate-300 hover:bg-navy-800/80 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge && (
                <span className="rounded-full bg-purple-400/20 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Card */}
      <div className="border-t border-slate-800/80 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-navy-950/70 border border-slate-800/80 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-sm font-bold text-white">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn-secondary w-full justify-center text-xs py-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-navy-900/95 backdrop-blur-xl z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-navy-900 border-r border-slate-800 z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-navy-950/85 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-slate-800 bg-navy-900 p-2 text-slate-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span>CampusMate Institute of Technology</span>
              {user?.department && (
                <>
                  <span>•</span>
                  <span className="text-slate-200 font-medium">{user.department}</span>
                </>
              )}
              {user?.rollNo && (
                <>
                  <span>•</span>
                  <span className="font-mono text-purple-300">{user.rollNo}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <ThemeToggle />
            <span className={`badge border capitalize ${roleBadgeStyles}`}>
              <ShieldCheck className="h-3 w-3" />
              {user?.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
