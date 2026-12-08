import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, updateCollectionItem } from '../../services/storageService';
import { sanitizeText, formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyAttendance() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['users', 'subjects', 'attendance', 'departments']);

  const [department, setDepartment] = useState(user?.department || 'CSE');
  const [semester, setSemester] = useState('5');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState({});
  const [saving, setSaving] = useState(false);

  const subjects = useMemo(() => {
    return (data.subjects || []).filter(
      (s) => s.department === department && String(s.semester) === semester
    );
  }, [data.subjects, department, semester]);

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.id === subjectId)) {
      setSubjectId(subjects[0].id);
    } else if (subjects.length === 0) {
      setSubjectId('');
    }
  }, [subjects, subjectId]);

  const students = useMemo(() => {
    return (data.users || []).filter(
      (u) =>
        u.role === 'student' &&
        u.status !== 'inactive' &&
        u.department === department &&
        String(u.semester || 5) === semester
    );
  }, [data.users, department, semester]);

  const selectedSubject = subjects.find((s) => s.id === subjectId);

  const setStudentEntry = (stuId, field, value) => {
    setEntries((prev) => ({
      ...prev,
      [stuId]: {
        status: prev[stuId]?.status || 'Present',
        remark: prev[stuId]?.remark || '',
        [field]: value
      }
    }));
  };

  const markAllPresent = () => {
    const next = {};
    students.forEach((s) => {
      next[s.id] = { status: 'Present', remark: entries[s.id]?.remark || '' };
    });
    setEntries(next);
  };

  const handleSaveAttendance = async () => {
    if (!selectedSubject) {
      showToast('Please select a subject first.', 'error');
      return;
    }
    if (students.length === 0) {
      showToast('No students enrolled in this department & semester.', 'error');
      return;
    }

    setSaving(true);
    try {
      const existing = data.attendance || [];
      for (const stu of students) {
        const entry = entries[stu.id] || { status: 'Present', remark: '' };
        const cleanRemark = sanitizeText(entry.remark, 250);
        const match = existing.find(
          (r) =>
            r.studentId === stu.id &&
            r.subjectId === selectedSubject.id &&
            r.date === date
        );

        if (match) {
          await updateCollectionItem('attendance', match.id, {
            status: entry.status,
            remark: cleanRemark,
            markedBy: user.id
          });
        } else {
          await createCollectionItem('attendance', {
            studentId: stu.id,
            studentName: stu.name,
            rollNo: stu.rollNo || '',
            department,
            semester: Number(semester),
            subjectId: selectedSubject.id,
            subjectName: selectedSubject.name,
            date,
            status: entry.status,
            remark: cleanRemark,
            markedBy: user.id
          });
        }
      }
      showToast(`Attendance saved for ${students.length} student(s) in ${selectedSubject.name}!`);
    } catch (err) {
      showToast(err?.message || 'Failed to save attendance.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const recentMarked = useMemo(() => {
    return (data.attendance || [])
      .filter((a) => a.markedBy === user?.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);
  }, [data.attendance, user?.id]);

  if (loading) return <LoadingState message="Loading attendance register..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mark Daily Attendance & Student Remarks"
        subtitle="Record Present/Absent status and daily academic remarks per session."
        actions={
          <button type="button" onClick={markAllPresent} className="btn-secondary text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Mark All Present
          </button>
        }
      />

      {/* Session Controls */}
      <div className="glass-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Department</label>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field">
            {(data.departments || []).map((d) => (
              <option key={d.id} value={d.code}>
                {d.code}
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
          <label className="block text-xs font-medium text-slate-400 mb-1">Subject</label>
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="input-field">
            {subjects.length === 0 ? (
              <option value="">No subjects configured</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Lecture Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {/* Attendance Marking Table */}
      {students.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No students in selected batch"
          description="Try selecting CSE Semester 5 or add students from the Admin portal."
        />
      ) : (
        <div className="glass-card p-5 space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Roll No</th>
                  <th className="py-3 pr-4">Student Name</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Daily Remark (Optional)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {students.map((stu) => {
                  const status = entries[stu.id]?.status || 'Present';
                  const remark = entries[stu.id]?.remark || '';
                  return (
                    <tr key={stu.id} className="hover:bg-navy-800/30">
                      <td className="py-3 pr-4 font-mono text-xs text-purple-300">{stu.rollNo || '—'}</td>
                      <td className="py-3 pr-4 font-semibold text-white">{stu.name}</td>
                      <td className="py-3 pr-4">
                        <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-950 p-1">
                          {['Present', 'Absent'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setStudentEntry(stu.id, 'status', opt)}
                              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                                status === opt
                                  ? opt === 'Present'
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-rose-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3">
                        <input
                          type="text"
                          value={remark}
                          onChange={(e) => setStudentEntry(stu.id, 'remark', e.target.value)}
                          placeholder="e.g., Good lab participation / Missed quiz"
                          className="input-field py-2 text-xs"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={saving || !selectedSubject}
              onClick={handleSaveAttendance}
              className="btn-primary px-6"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving Attendance...' : 'Save Session Attendance'}
            </button>
          </div>
        </div>
      )}

      {/* Attendance Reports Summary */}
      <div className="glass-card p-5 space-y-3">
        <h3 className="text-base font-semibold text-white">Batch Attendance Report ({department} • Sem {semester})</h3>
        {students.length === 0 ? (
          <p className="text-xs text-slate-400">No students in selected batch.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 uppercase text-slate-400">
                  <th className="py-2 pr-4">Roll No</th>
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4 text-right">Sessions</th>
                  <th className="py-2 pr-4 text-right">Present</th>
                  <th className="py-2 text-right">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {students.map((stu) => {
                  const recs = (data.attendance || []).filter((a) => a.studentId === stu.id);
                  const pres = recs.filter((a) => a.status === 'Present').length;
                  const pct = recs.length ? Math.round((pres / recs.length) * 100) : 100;
                  return (
                    <tr key={stu.id}>
                      <td className="py-2.5 pr-4 font-mono text-purple-300">{stu.rollNo}</td>
                      <td className="py-2.5 pr-4 font-medium text-white">{stu.name}</td>
                      <td className="py-2.5 pr-4 text-right font-mono">{recs.length}</td>
                      <td className="py-2.5 pr-4 text-right font-mono">{pres}</td>
                      <td className={`py-2.5 text-right font-mono font-bold ${pct < 75 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {pct}% {pct < 75 ? '(Below 75%)' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Log */}
      {recentMarked.length > 0 && (
        <div className="glass-card p-5 space-y-3">
          <h3 className="text-base font-semibold text-white">Recently Marked by You</h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {recentMarked.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-navy-950/60 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">
                    {item.studentName} • {item.subjectName}
                  </p>
                  <p className="text-slate-400 mt-0.5">{item.remark || 'No remark added'}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusBadge status={item.status} />
                  <p className="text-[10px] text-slate-500 mt-1">{formatDate(item.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
