import { useMemo, useState } from 'react';
import { CalendarCheck, AlertTriangle, CheckCircle2, Filter, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { calculateAttendanceSummary, formatDate } from '../../utils/validators';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { PageHeader, StatCard, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';
import { BarChartCard } from '../../components/common/SvgCharts';

export default function StudentAttendance() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, settings, loading } = useCampusData(['attendance'], true);

  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const requiredPct = settings.requiredAttendancePct || 75;

  const myRecords = useMemo(() => {
    return (data.attendance || [])
      .filter((r) => r.studentId === user?.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data.attendance, user?.id]);

  const summary = useMemo(() => calculateAttendanceSummary(myRecords, requiredPct), [myRecords, requiredPct]);

  const monthlyReport = useMemo(() => {
    const map = {};
    myRecords.forEach((rec) => {
      const d = new Date(rec.date);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      if (!map[key]) map[key] = { key, label, total: 0, present: 0, absent: 0 };
      map[key].total += 1;
      if (rec.status === 'Present') map[key].present += 1;
      else map[key].absent += 1;
    });
    return Object.values(map)
      .sort((a, b) => b.key.localeCompare(a.key))
      .map((m) => ({
        ...m,
        percentage: m.total > 0 ? Number(((m.present / m.total) * 100).toFixed(1)) : 0
      }));
  }, [myRecords]);

  const handleDownloadMonthlyReport = () => {
    downloadAsPdf({
      filename: `attendance-report-${(user?.rollNo || 'student').toLowerCase()}.pdf`,
      title: 'MONTHLY & SUBJECT-WISE ATTENDANCE REPORT',
      subtitle: `${user?.name || ''} (${user?.rollNo || 'N/A'}) • ${user?.department || ''} • Threshold: ${requiredPct}%`,
      lines: [
        `Overall Attendance: ${summary.percentage}% (${summary.present}/${summary.total} sessions)`,
        '',
        'MONTHLY ATTENDANCE SUMMARY',
        '------------------------------------------------------------',
        ...monthlyReport.map(
          (m) => `${m.label.padEnd(20)} Present: ${String(m.present).padStart(2)}/${String(m.total).padEnd(4)} (${m.percentage}%)`
        ),
        '',
        'SUBJECT-WISE SUMMARY',
        '------------------------------------------------------------',
        ...summary.bySubject.map(
          (s) => `${s.subject.slice(0, 32).padEnd(34)} ${s.present}/${s.total} (${s.percentage}%)`
        )
      ]
    });
    showToast('Downloaded Monthly Attendance Report PDF!');
  };

  const filteredRecords = useMemo(() => {
    return myRecords.filter((r) => {
      const matchSub = subjectFilter === 'All' || r.subjectName === subjectFilter;
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSub && matchStatus;
    });
  }, [myRecords, subjectFilter, statusFilter]);

  if (loading) return <LoadingState message="Loading attendance history & remarks..." />;

  const chartData = summary.bySubject.map((s) => ({
    label: s.subject.split(' ').slice(0, 2).join(' '),
    value: s.percentage
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Attendance & Monthly Reports"
        subtitle={`College minimum required attendance threshold: ${requiredPct}%`}
        actions={
          myRecords.length > 0 && (
            <button type="button" onClick={handleDownloadMonthlyReport} className="btn-secondary text-xs py-2">
              <Download className="h-3.5 w-3.5" />
              Download Monthly Report (PDF)
            </button>
          )
        }
      />

      {summary.isBelowThreshold ? (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-100">
          <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold">
              Low Attendance Warning — Current Average: {summary.percentage}%
            </p>
            <p className="text-xs text-rose-200/80 mt-0.5">
              You are below the mandatory {requiredPct}% requirement. Please prioritize classes where your subject attendance is below threshold.
            </p>
          </div>
        </div>
      ) : (
        myRecords.length > 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-100">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <p className="text-sm font-medium">
              Great standing! Your overall attendance ({summary.percentage}%) meets the {requiredPct}% college requirement.
            </p>
          </div>
        )
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Attendance Rate"
          value={`${summary.percentage}%`}
          subtitle={`Required: ${requiredPct}%`}
          icon={CalendarCheck}
          accent={summary.isBelowThreshold ? 'rose' : 'emerald'}
        />
        <StatCard title="Classes Present" value={summary.present} subtitle={`Out of ${summary.total} sessions`} accent="purple" />
        <StatCard title="Classes Absent" value={summary.absent} subtitle="Check remarks below" accent="amber" />
      </div>

      {/* Subject-wise Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <BarChartCard
          title="Subject-Wise Attendance (%)"
          subtitle="Percentage across enrolled courses"
          data={chartData}
          valueSuffix="%"
        />

        <div className="glass-card p-5 space-y-3">
          <h3 className="text-base font-semibold text-white">Subject Progress Breakdown</h3>
          {summary.bySubject.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No subject attendance recorded yet.</p>
          ) : (
            <div className="space-y-3.5">
              {summary.bySubject.map((sub) => {
                const low = sub.percentage < requiredPct;
                return (
                  <div key={sub.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{sub.subject}</span>
                      <span className={`font-semibold ${low ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {sub.percentage}% ({sub.present}/{sub.total})
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-navy-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          low ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                        }`}
                        style={{ width: `${Math.min(100, sub.percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Attendance Reports */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">Monthly Attendance Reports</h3>
            <p className="text-xs text-slate-400">Month-by-month attendance breakdown against the {requiredPct}% requirement</p>
          </div>
        </div>
        {monthlyReport.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No monthly attendance records yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {monthlyReport.map((m) => {
              const low = m.percentage < requiredPct;
              return (
                <div key={m.key} className="rounded-xl border border-slate-800 bg-navy-950/60 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{m.label}</span>
                    <span className={`font-mono text-xs font-bold ${low ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {m.percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${m.percentage}%` }} />
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    Present: {m.present} • Absent: {m.absent} • Total: {m.total}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daily Attendance Log */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-purple-400" />
            <h3 className="text-base font-semibold text-white">Daily Attendance History & Remarks</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="input-field sm:w-56 py-2 text-xs"
            >
              <option value="All">All Subjects</option>
              {summary.bySubject.map((s) => (
                <option key={s.subject} value={s.subject}>
                  {s.subject}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field sm:w-36 py-2 text-xs"
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No attendance records found"
            description="No records match your current filter selection."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Subject</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Faculty Daily Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-navy-800/40 transition-colors">
                    <td className="py-3 pr-4 whitespace-nowrap text-xs font-mono text-slate-300">
                      {formatDate(rec.date)}
                    </td>
                    <td className="py-3 pr-4 font-medium text-white">{rec.subjectName}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={rec.status} />
                    </td>
                    <td className="py-3 text-xs text-slate-300">{rec.remark || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
