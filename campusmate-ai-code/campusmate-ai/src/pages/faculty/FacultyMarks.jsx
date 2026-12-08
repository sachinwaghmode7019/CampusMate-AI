import { useEffect, useMemo, useState } from 'react';
import { Award, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { upsertCollectionItem, generateId } from '../../services/storageService';
import { calculateGrade, calculateSGPA, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState } from '../../components/common/UIPrimitives';

export default function FacultyMarks() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['users', 'subjects', 'results']);

  const students = useMemo(
    () => (data.users || []).filter((u) => u.role === 'student' && u.status !== 'inactive'),
    [data.users]
  );

  const [studentId, setStudentId] = useState('');
  const [semester, setSemester] = useState('5');
  const [examSession, setExamSession] = useState('Nov 2025 (Current)');
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (students.length > 0 && !studentId) {
      setStudentId(students[0].id);
    }
  }, [students, studentId]);

  const selectedStudent = students.find((s) => s.id === studentId);

  // Load existing result or prefill from department subjects
  useEffect(() => {
    if (!studentId) return;
    const existing = (data.results || []).find(
      (r) => r.studentId === studentId && String(r.semester) === String(semester)
    );
    if (existing) {
      setExamSession(existing.examSession || 'Nov 2025 (Current)');
      setRows(existing.subjects.map((s) => ({ ...s })));
      return;
    }

    const stu = students.find((s) => s.id === studentId);
    const deptSubs = (data.subjects || []).filter(
      (sub) => sub.department === (stu?.department || user?.department) && String(sub.semester) === String(semester)
    );
    if (deptSubs.length > 0) {
      setRows(
        deptSubs.map((sub) => ({
          code: sub.code,
          name: sub.name,
          internal: 24,
          external: 55,
          maxMarks: 100,
          credits: sub.credits || 4
        }))
      );
    } else {
      setRows([{ code: 'CS501', name: 'Core Subject', internal: 24, external: 55, maxMarks: 100, credits: 4 }]);
    }
  }, [studentId, semester, data.results, data.subjects, students, user?.department]);

  const updateRow = (idx, field, value) => {
    setRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { code: 'SUB00', name: '', internal: 0, external: 0, maxMarks: 100, credits: 4 }
    ]);
  };

  const removeRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const computedSgpa = useMemo(() => calculateSGPA(rows), [rows]);

  const handleSaveMarks = async () => {
    if (!selectedStudent) return;
    if (rows.length === 0) {
      showToast('Add at least one subject row.', 'error');
      return;
    }

    for (const r of rows) {
      const code = sanitizeText(r.code, 20);
      const name = sanitizeText(r.name, 100);
      const internal = Number(r.internal);
      const external = Number(r.external);
      const maxMarks = Number(r.maxMarks) || 100;

      if (!code || !name) {
        showToast('Every subject row must have a code and name.', 'error');
        return;
      }
      if (internal < 0 || external < 0 || internal + external > maxMarks) {
        showToast(`Invalid marks for ${name}: Internal + External cannot exceed ${maxMarks}.`, 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const existing = (data.results || []).find(
        (r) => r.studentId === selectedStudent.id && String(r.semester) === String(semester)
      );
      const id = existing?.id || generateId('res');
      const cleanedSubjects = rows.map((r) => ({
        code: sanitizeText(r.code, 20),
        name: sanitizeText(r.name, 100),
        internal: Number(r.internal) || 0,
        external: Number(r.external) || 0,
        maxMarks: Number(r.maxMarks) || 100,
        credits: Number(r.credits) || 4
      }));

      await upsertCollectionItem('results', id, {
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        rollNo: selectedStudent.rollNo || '',
        department: selectedStudent.department,
        semester: Number(semester),
        examSession: sanitizeText(examSession, 60) || 'Nov 2025',
        sgpa: calculateSGPA(cleanedSubjects),
        subjects: cleanedSubjects
      });
      showToast(`Saved Semester ${semester} marksheet for ${selectedStudent.name}!`);
    } catch (err) {
      showToast(err?.message || 'Could not save marks.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading marksheet editor..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enter & Update Semester Marks"
        subtitle="Publish subject-wise internal and external marks. Grades and SGPA calculate automatically."
        actions={
          <div className="rounded-xl border border-purple-500/30 bg-purple-500/15 px-4 py-2 text-sm font-bold text-purple-200">
            Computed SGPA: {computedSgpa.toFixed(2)}
          </div>
        }
      />

      <div className="glass-card p-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Select Student</label>
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="input-field">
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.rollNo || s.department})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Semester</label>
          <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input-field">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={String(s)}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Exam Session Label</label>
          <input
            type="text"
            value={examSession}
            onChange={(e) => setExamSession(e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      <div className="glass-card p-5 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-3">Code</th>
                <th className="py-3 pr-3">Subject Name</th>
                <th className="py-3 pr-3 w-20">Credits</th>
                <th className="py-3 pr-3 w-24">Internal</th>
                <th className="py-3 pr-3 w-24">External</th>
                <th className="py-3 pr-3 w-24">Max</th>
                <th className="py-3 pr-3">Total / Grade</th>
                <th className="py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row, idx) => {
                const total = (Number(row.internal) || 0) + (Number(row.external) || 0);
                const { grade } = calculateGrade(total, Number(row.maxMarks) || 100);
                return (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3">
                      <input
                        type="text"
                        value={row.code}
                        onChange={(e) => updateRow(idx, 'code', e.target.value)}
                        className="input-field py-1.5 text-xs font-mono w-24"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(idx, 'name', e.target.value)}
                        className="input-field py-1.5 text-xs min-w-[180px]"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={row.credits}
                        onChange={(e) => updateRow(idx, 'credits', e.target.value)}
                        className="input-field py-1.5 text-xs w-16"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={row.internal}
                        onChange={(e) => updateRow(idx, 'internal', e.target.value)}
                        className="input-field py-1.5 text-xs w-20"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={row.external}
                        onChange={(e) => updateRow(idx, 'external', e.target.value)}
                        className="input-field py-1.5 text-xs w-20"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="25"
                        max="200"
                        value={row.maxMarks}
                        onChange={(e) => updateRow(idx, 'maxMarks', e.target.value)}
                        className="input-field py-1.5 text-xs w-20"
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-white whitespace-nowrap">
                      {total} ({grade})
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        className="text-rose-400 hover:text-rose-300 p-1"
                        title="Remove subject"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" onClick={addRow} className="btn-secondary text-xs">
            <Plus className="h-4 w-4" />
            Add Subject Row
          </button>
          <button type="button" disabled={saving} onClick={handleSaveMarks} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Publishing...' : 'Save & Publish Marksheet'}
          </button>
        </div>
      </div>
    </div>
  );
}
