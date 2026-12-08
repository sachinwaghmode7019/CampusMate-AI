import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, User, Mail, Lock, Building2, Hash, BookOpen, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeToggle from '../components/common/ThemeToggle';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    department: 'CSE',
    semester: '5',
    rollNo: '',
    subject: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        department: form.department,
        semester: Number(form.semester),
        rollNo: form.rollNo,
        subject: form.subject
      });
      showToast('Account created successfully!');
      navigate(`/${profile.role}`);
    } catch (err) {
      setError(err?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 right-1/3 h-80 w-80 rounded-full bg-purple-600/20 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-lg">
        <div className="flex justify-end mb-3">
          <ThemeToggle />
        </div>
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold text-white">CampusMate</span>
            <span className="ml-1 text-base font-semibold text-purple-400">AI</span>
          </div>
        </Link>

        <div className="glass-card p-7">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white">Create your campus account</h1>
            <p className="mt-1 text-sm text-slate-400">Register as a Student or Faculty member</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'student', label: 'Student Account' },
                { id: 'faculty', label: 'Faculty Account' }
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => updateField('role', r.id)}
                  className={`rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                    form.role === r.id
                      ? 'border-purple-500 bg-purple-500/20 text-white shadow-sm'
                      : 'border-slate-700/80 bg-navy-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Riya Kulkarni"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">College Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="riya@campusmate.edu"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Department</label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <select
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="input-field pl-10"
                  >
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="AIDS">AIDS</option>
                    <option value="AIML">AIML</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                  </select>
                </div>
              </div>

              {form.role === 'student' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Semester</label>
                  <select
                    value={form.semester}
                    onChange={(e) => updateField('semester', e.target.value)}
                    className="input-field"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Primary Subject</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => updateField('subject', e.target.value)}
                      placeholder="Operating Systems"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              )}
            </div>

            {form.role === 'student' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Roll Number (Optional)</label>
                <div className="relative">
                  <Hash className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={form.rollNo}
                    onChange={(e) => updateField('rollNo', e.target.value)}
                    placeholder="CSE23052"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Min 6 characters"
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Repeat password"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-purple-400 hover:text-purple-300">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
