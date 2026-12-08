import { useMemo, useState } from 'react';
import { Users, Search, Eye, Mail, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { calculateAttendanceSummary, calculateCGPA, formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyStudents() {
  const { user } = useAuth();
  const { data, settings, loading } = useCampusData(['users', 'attendance', 'results', 'departments'], true);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState(user?.department || 'All');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const students = useMemo(() => {
    return (data.users || []).filter((u) => {
      if (u.role !== 'student') return false;
      const matchDept = deptFilter === 'All' || u.department === deptFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.rollNo?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [data.users, deptFilter, search]);

  const getStudentMetrics = (stu) => {
    const att = (data.attendance || []).filter((a) => a.studentId === stu.id);
    const attSum = calculateAttendanceSummary(att, settings.requiredAttendancePct || 75);
    const res = (data.results || []).filter((r) => r.studentId === stu.id);
    const cgpa = calculateCGPA(res);
    return { att, attSum, res, cgpa };
  };

  if (loading) return <LoadingState message="Loading assigned students..." />;

  const activeMetrics = selectedStudent ? getStudentMetrics(selectedStudent) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Students Directory"
        subtitle="Inspect student attendance standing, CGPA, and recent faculty remarks."
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll number, or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="All">All Departments</option>
          {(data.departments || []).map((d) => (
            <option key={d.id} value={d.code}>{d.code}</option>
          ))}
        </select>
      </div>

      {students.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Try changing your department filter." />
      ) : (
        <div className="glass-card overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Roll No</th>
                <th className="py-3 pr-4">Dept / Sem</th>
                <th className="py-3 pr-4">Attendance</th>
                <th className="py-3 pr-4">CGPA</th>
                <th className="py-3 text-right">Academic Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {students.map((stu) => {
                const { attSum, cgpa } = getStudentMetrics(stu);
                return (
                  <tr key={stu.id} className="hover:bg-navy-800/40">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-white">{stu.name}</p>
                      <p className="text-xs text-slate-400">{stu.email}</p>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-purple-300">{stu.rollNo || '—'}</td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">
                      {stu.department} • Sem {stu.semester || 5}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`font-semibold text-xs ${
                          attSum.isBelowThreshold ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {attSum.percentage}% ({attSum.present}/{attSum.total})
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-white">
                      {cgpa ? cgpa.toFixed(2) : '—'}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(stu)}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name}
        subtitle={`${selectedStudent?.rollNo || ''} • ${selectedStudent?.department} • Semester ${selectedStudent?.semester}`}
      >
        {selectedStudent && activeMetrics && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-navy-950/70 border border-slate-800 p-3 flex items-center gap-2">
                <Mail className="h-4 w-4 text-purple-400" />
                <span className="truncate text-slate-200">{selectedStudent.email}</span>
              </div>
              <div className="rounded-xl bg-navy-950/70 border border-slate-800 p-3 flex items-center gap-2">
                <Phone className="h-4 w-4 text-sky-400" />
                <span className="text-slate-200">{selectedStudent.phone || 'N/A'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-navy-950/70 border border-slate-800 p-3.5">
                <p className="text-xs text-slate-400">Overall Attendance</p>
                <p className="text-xl font-bold text-white mt-1">{activeMetrics.attSum.percentage}%</p>
              </div>
              <div className="rounded-xl bg-navy-950/70 border border-slate-800 p-3.5">
                <p className="text-xs text-slate-400">Cumulative CGPA</p>
                <p className="text-xl font-bold text-white mt-1">
                  {activeMetrics.cgpa ? activeMetrics.cgpa.toFixed(2) : '—'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Recent Attendance & Remarks
              </h4>
              {activeMetrics.att.length === 0 ? (
                <p className="text-xs text-slate-500">No attendance history yet.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {activeMetrics.att.slice(0, 8).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-navy-950/60 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-white">{a.subjectName}</p>
                        <p className="text-slate-400">{a.remark || 'No remark'}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <StatusBadge status={a.status} />
                        <p className="text-[10px] text-slate-500 mt-1">{formatDate(a.date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
