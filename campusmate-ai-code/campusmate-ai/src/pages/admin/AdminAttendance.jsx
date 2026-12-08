import { useMemo, useState } from 'react';
import { CalendarCheck, Search, Trash2, Save } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { updateCollectionItem, deleteCollectionItem, updateCollegeSettings } from '../../services/storageService';
import { formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function AdminAttendance() {
  const { data, settings, loading } = useCampusData(['attendance'], true);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [threshold, setThreshold] = useState(String(settings.requiredAttendancePct || 75));

  const records = useMemo(() => {
    return (data.attendance || [])
      .filter((r) => {
        const matchDept = deptFilter === 'All' || r.department === deptFilter;
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          r.studentName?.toLowerCase().includes(q) ||
          r.rollNo?.toLowerCase().includes(q) ||
          r.subjectName?.toLowerCase().includes(q);
        return matchDept && matchSearch;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data.attendance, deptFilter, search]);

  const handleSaveThreshold = async () => {
    const num = Math.min(95, Math.max(50, Number(threshold) || 75));
    await updateCollegeSettings({ requiredAttendancePct: num });
    setThreshold(String(num));
    showToast(`Minimum required attendance updated to ${num}%.`);
  };

  const toggleRecordStatus = async (rec) => {
    const next = rec.status === 'Present' ? 'Absent' : 'Present';
    await updateCollectionItem('attendance', rec.id, { status: next });
    showToast(`Updated ${rec.studentName} (${rec.subjectName}) to ${next}.`);
  };

  if (loading) return <LoadingState message="Loading college attendance records..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Attendance Records"
        subtitle="Audit campus-wide attendance logs, correct entries, and configure minimum attendance policy."
      />

      {/* Policy Threshold Card */}
      <div className="glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">Minimum Required Attendance Percentage</p>
          <p className="text-xs text-slate-400">
            Students falling below this percentage receive automated eligibility warnings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="50"
            max="95"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="input-field w-24 py-2 text-center font-mono"
          />
          <span className="text-sm text-slate-400">%</span>
          <button type="button" onClick={handleSaveThreshold} className="btn-primary py-2 text-xs">
            <Save className="h-3.5 w-3.5" />
            Save Policy
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, roll no, or subject..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="input-field sm:w-44"
        >
          <option value="All">All Departments</option>
          <option value="CSE">CSE</option>
          <option value="IT">IT</option>
          <option value="ECE">ECE</option>
          <option value="MECH">MECH</option>
        </select>
      </div>

      {records.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No attendance records" description="No logs match your filter." />
      ) : (
        <div className="glass-card overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Subject</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Remark</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-navy-800/40">
                  <td className="py-3 pr-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                    {formatDate(rec.date)}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-white">{rec.studentName}</p>
                    <p className="text-[11px] text-slate-400">
                      {rec.rollNo} • {rec.department}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-200">{rec.subjectName}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={rec.status} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-400">{rec.remark || '—'}</td>
                  <td className="py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => toggleRecordStatus(rec)}
                      className="btn-secondary text-xs py-1 px-2.5"
                    >
                      Flip Status
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCollectionItem('attendance', rec.id);
                        showToast('Attendance entry deleted.', 'info');
                      }}
                      className="text-rose-400 hover:text-rose-300 p-1 align-middle"
                      title="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
