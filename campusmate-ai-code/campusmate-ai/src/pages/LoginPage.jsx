import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, ArrowRight, Sparkles, UserCheck, Users, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeToggle from '../components/common/ThemeToggle';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, loginWithDemoRole, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const profile = await login(email, password);
      showToast(`Welcome back, ${profile.name}!`);
      navigate(`/${profile.role}`);
    } catch (err) {
      setError(err?.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setSubmitting(true);
    try {
      const profile = await loginWithDemoRole(role);
      showToast(`Signed in as ${profile.name} (${role})`);
      navigate(`/${profile.role}`);
    } catch (err) {
      setError(err?.message || 'Demo sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 left-1/3 h-80 w-80 rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-indigo-600/15 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-purple-900/40">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold text-white">CampusMate</span>
            <span className="ml-1 text-base font-semibold text-purple-400">AI</span>
          </div>
        </Link>

        <div className="glass-card p-7">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white">Sign in to your portal</h1>
            <p className="mt-1 text-sm text-slate-400">
              {isFirebaseConfigured ? 'Firebase Authentication Active' : 'Demo Mode Active — Instant role access enabled'}
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">College Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@campusmate.edu"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {!isFirebaseConfigured && (
            <div className="mt-6 pt-6 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                1-Click Demo Role Sign-In
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('student')}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 text-xs font-medium text-purple-200 hover:bg-purple-500/20 transition-colors"
                >
                  <UserCheck className="h-4 w-4 text-purple-400" />
                  Student
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('faculty')}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs font-medium text-sky-200 hover:bg-sky-500/20 transition-colors"
                >
                  <Users className="h-4 w-4 text-sky-400" />
                  Faculty
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('admin')}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-rose-400" />
                  Admin
                </button>
              </div>
              <p className="mt-3 text-[11px] text-slate-400 text-center">
                Demo emails: <span className="text-slate-300">student@campusmate.edu</span>,{' '}
                <span className="text-slate-300">faculty@campusmate.edu</span>,{' '}
                <span className="text-slate-300">admin@campusmate.edu</span> (any 6+ char password)
              </p>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-400">
            New to CampusMate AI?{' '}
            <Link to="/register" className="font-semibold text-purple-400 hover:text-purple-300">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
