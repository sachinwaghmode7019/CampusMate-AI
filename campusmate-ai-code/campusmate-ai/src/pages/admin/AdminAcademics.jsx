import { useState } from 'react';
import { Building2, BookOpen, Layers, Plus, Trash2 } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { createCollectionItem, deleteCollectionItem, updateCollectionItem } from '../../services/storageService';
import { sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, StatusBadge } from '../../components/common/UIPrimitives';

export default function AdminAcademics() {
  const { data, loading } = useCampusData(['departments', 'subjects', 'semesters', 'users']);
  const { showToast } = useToast();

  const [tab, setTab] = useState('departments');

  // Department form
  const [deptForm, setDeptForm] = useState({ code: '', name: '', head: '' });
  // Subject form
  const [subForm, setSubForm] = useState({
    code: '',
    name: '',
    department: 'CSE',
    semester: '5',
    credits: '4',
    facultyId: ''
  });
  // Semester form
  const [semForm, setSemForm] = useState({ number: '', label: '' });

  const facultyList = (data.users || []).filter((u) => u.role === 'faculty');

  const handleAddDept = async (e) => {
    e.preventDefault();
    const code = sanitizeText(deptForm.code, 12).toUpperCase();
    const name = sanitizeText(deptForm.name, 100);
    if (!code || !name) return;
    await createCollectionItem('departments', { code, name, head: sanitizeText(deptForm.head, 80) || 'TBD' });
    setDeptForm({ code: '', name: '', head: '' });
    showToast(`Added department ${code}.`);
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    const code = sanitizeText(subForm.code, 16).toUpperCase();
    const name = sanitizeText(subForm.name, 120);
    if (!code || !name) return;
    const fac = facultyList.find((f) => f.id === subForm.facultyId);
    await createCollectionItem('subjects', {
      code,
      name,
      department: subForm.department,
      semester: Number(subForm.semester) || 5,
      credits: Number(subForm.credits) || 4,
      facultyId: fac?.id || '',
      facultyName: fac?.name || 'Unassigned'
    });
    setSubForm((prev) => ({ ...prev, code: '', name: '' }));
    showToast(`Added subject ${code} — ${name}.`);
  };

  const handleAddSemester = async (e) => {
    e.preventDefault();
    const num = Number(semForm.number);
    const label = sanitizeText(semForm.label, 40) || `Semester ${num}`;
    if (!num || num < 1) return;
    await createCollectionItem('semesters', { number: num, label, active: true });
    setSemForm({ number: '', label: '' });
    showToast(`Added ${label}.`);
  };

  if (loading) return <LoadingState message="Loading departments, subjects, and semesters..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments, Subjects & Semesters"
        subtitle="Configure college academic structure and faculty course assignments."
      />

      <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-900 p-1">
        {[
          { id: 'departments', label: 'Departments', icon: Building2 },
          { id: 'subjects', label: 'Subjects', icon: BookOpen },
          { id: 'semesters', label: 'Semesters', icon: Layers }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Departments Tab */}
      {tab === 'departments' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleAddDept} className="glass-card p-5 space-y-3 h-fit">
            <h3 className="font-bold text-white">Add Department</h3>
            <input
              type="text"
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
              placeholder="Code (e.g., AIDS)"
              className="input-field"
            />
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              placeholder="Department Full Name"
              className="input-field"
            />
            <input
              type="text"
              value={deptForm.head}
              onChange={(e) => setDeptForm({ ...deptForm, head: e.target.value })}
              placeholder="Head of Department"
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              Add Department
            </button>
          </form>

          <div className="lg:col-span-2 grid gap-3 sm:grid-cols-2">
            {(data.departments || []).map((d) => (
              <div key={d.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="badge bg-purple-500/15 text-purple-300 border border-purple-500/30 font-mono">
                    {d.code}
                  </span>
                  <h4 className="font-bold text-white mt-2">{d.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">HOD: {d.head || 'TBD'}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCollectionItem('departments', d.id);
                    showToast(`Removed department ${d.code}`, 'info');
                  }}
                  className="text-rose-400 hover:text-rose-300 p-1"
                  title="Delete department"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subjects Tab */}
      {tab === 'subjects' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleAddSubject} className="glass-card p-5 space-y-3 h-fit">
            <h3 className="font-bold text-white">Add Subject</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={subForm.code}
                onChange={(e) => setSubForm({ ...subForm, code: e.target.value })}
                placeholder="Code (CS506)"
                className="input-field"
              />
              <input
                type="number"
                min="1"
                max="8"
                value={subForm.credits}
                onChange={(e) => setSubForm({ ...subForm, credits: e.target.value })}
                placeholder="Credits"
                className="input-field"
              />
            </div>
            <input
              type="text"
              required
              value={subForm.name}
              onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
              placeholder="Subject Name"
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={subForm.department}
                onChange={(e) => setSubForm({ ...subForm, department: e.target.value })}
                className="input-field"
              >
                {(data.departments || []).map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
              <select
                value={subForm.semester}
                onChange={(e) => setSubForm({ ...subForm, semester: e.target.value })}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={subForm.facultyId}
              onChange={(e) => setSubForm({ ...subForm, facultyId: e.target.value })}
              className="input-field"
            >
              <option value="">Assign Faculty (Optional)</option>
              {facultyList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.department})
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              Add Subject
            </button>
          </form>

          <div className="lg:col-span-2 glass-card overflow-x-auto p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Dept / Sem</th>
                  <th className="py-2.5 pr-3">Faculty</th>
                  <th className="py-2.5 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(data.subjects || []).map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-3 pr-3 font-mono text-xs text-purple-300">{sub.code}</td>
                    <td className="py-3 pr-3 font-medium text-white">{sub.name}</td>
                    <td className="py-3 pr-3 text-xs text-slate-300">
                      {sub.department} • Sem {sub.semester} ({sub.credits} Cr)
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-400">{sub.facultyName}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteCollectionItem('subjects', sub.id);
                          showToast(`Removed ${sub.code}`, 'info');
                        }}
                        className="text-rose-400 hover:text-rose-300 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Semesters Tab */}
      {tab === 'semesters' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleAddSemester} className="glass-card p-5 space-y-3 h-fit">
            <h3 className="font-bold text-white">Add Semester</h3>
            <input
              type="number"
              min="1"
              max="12"
              required
              value={semForm.number}
              onChange={(e) => setSemForm({ ...semForm, number: e.target.value })}
              placeholder="Semester Number (e.g., 9)"
              className="input-field"
            />
            <input
              type="text"
              value={semForm.label}
              onChange={(e) => setSemForm({ ...semForm, label: e.target.value })}
              placeholder="Label (e.g., Semester 9)"
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              Add Semester
            </button>
          </form>

          <div className="lg:col-span-2 grid gap-3 sm:grid-cols-2">
            {[...(data.semesters || [])]
              .sort((a, b) => Number(a.number) - Number(b.number))
              .map((sem) => (
                <div key={sem.id} className="glass-card p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white">{sem.label}</h4>
                    <div className="mt-1">
                      <StatusBadge status={sem.active ? 'Active' : 'Inactive'} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCollectionItem('semesters', sem.id, { active: !sem.active })}
                      className="btn-secondary text-xs py-1.5 px-2.5"
                    >
                      Toggle
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCollectionItem('semesters', sem.id)}
                      className="text-rose-400 hover:text-rose-300 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
