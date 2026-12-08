import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  ShieldAlert,
  Briefcase,
  CalendarCheck,
  RotateCcw,
  Database
} from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { resetLocalDemoDatabase, seedFirestoreWithDemoData } from '../../services/storageService';
import { PageHeader, StatCard, LoadingState, StatusBadge } from '../../components/common/UIPrimitives';
import { BarChartCard, DonutChartCard } from '../../components/common/SvgCharts';

export default function AdminOverview() {
  const { isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const { data, settings, loading } = useCampusData(
    ['users', 'departments', 'attendance', 'placements', 'complaints', 'materials', 'questionPapers', 'assessments', 'assessmentAttempts', 'announcements', 'assignments'],
    true
  );
  const [seeding, setSeeding] = useState(false);

  const users = data.users || [];
  const students = users.filter((u) => u.role === 'student');
  const faculty = users.filter((u) => u.role === 'faculty');
  const attendance = data.attendance || [];
  const complaints = data.complaints || [];
  const placements = data.placements || [];

  const overallAttPct = useMemo(() => {
    if (!attendance.length) return 0;
    const present = attendance.filter((a) => a.status === 'Present').length;
    return Number(((present / attendance.length) * 100).toFixed(1));
  }, [attendance]);

  const totalPlaced = placements.reduce((acc, p) => acc + (Number(p.studentsPlaced) || 0), 0);
  const pendingComplaints = complaints.filter((c) => c.status !== 'Resolved').length;

  const deptEnrollmentChart = useMemo(() => {
    const counts = {};
    (data.departments || []).forEach((d) => {
      counts[d.code] = 0;
    });
    students.forEach((s) => {
      const k = s.department || 'Other';
      counts[k] = (counts[k] || 0) + 1;
    });
    return Object.entries(counts).map(([label, value]) => ({ label, value }));
  }, [data.departments, students]);

  const complaintSegments = useMemo(() => {
    return [
      { label: 'Pending', value: complaints.filter((c) => c.status === 'Pending').length, color: '#f59e0b' },
      { label: 'Under Review', value: complaints.filter((c) => c.status === 'Under Review').length, color: '#38bdf8' },
      { label: 'Resolved', value: complaints.filter((c) => c.status === 'Resolved').length, color: '#34d399' }
    ];
  }, [complaints]);

  const handleResetOrSeed = async () => {
    setSeeding(true);
    try {
      if (isFirebaseConfigured) {
        await seedFirestoreWithDemoData();
        showToast('Firestore seeded with demo college records!');
      } else {
        resetLocalDemoDatabase();
        showToast('Local demo database reset to initial sample data!', 'info');
      }
    } catch (err) {
      showToast(err?.message || 'Operation failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return <LoadingState message="Loading college analytics..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Analytics & Command Center"
        subtitle={`${settings.collegeName || 'CampusMate Institute'} • Academic Year ${settings.academicYear || '2025-2026'}`}
        actions={
          <button type="button" disabled={seeding} onClick={handleResetOrSeed} className="btn-secondary text-xs">
            {isFirebaseConfigured ? <Database className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
            {seeding ? 'Working...' : isFirebaseConfigured ? 'Seed Firestore Demo Data' : 'Reset Demo Data'}
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={students.length}
          subtitle={`${(data.departments || []).length} active departments`}
          icon={GraduationCap}
          accent="purple"
        />
        <StatCard
          title="Faculty Members"
          value={faculty.length}
          subtitle="Active teaching staff"
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="Campus Attendance"
          value={`${overallAttPct}%`}
          subtitle={`Threshold: ${settings.requiredAttendancePct || 75}%`}
          icon={CalendarCheck}
          accent="emerald"
        />
        <StatCard
          title="Open Complaints"
          value={pendingComplaints}
          subtitle={`${complaints.length} total confidential cases`}
          icon={ShieldAlert}
          accent={pendingComplaints > 0 ? 'rose' : 'emerald'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarChartCard
          title="Students by Department"
          subtitle="Active enrollment distribution"
          data={deptEnrollmentChart}
        />
        <DonutChartCard
          title="Confidential Complaint Resolution Status"
          subtitle="Tracked exclusively by Administration"
          segments={complaintSegments}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Confidential Complaints</h3>
            <Link to="/admin/complaints" className="text-xs font-medium text-purple-400 hover:text-purple-300">
              Manage All
            </Link>
          </div>
          {complaints.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No complaints recorded.</p>
          ) : (
            complaints.slice(0, 4).map((cmp) => (
              <div key={cmp.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{cmp.subject}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {cmp.category} • Target: {cmp.facultyName}
                  </p>
                </div>
                <StatusBadge status={cmp.status} />
              </div>
            ))
          )}
        </div>

        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Placement & Resource Summary</h3>
            <Link to="/admin/placements" className="text-xs font-medium text-purple-400 hover:text-purple-300">
              View Placements
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Briefcase className="h-4 w-4 text-emerald-400" />
                Total Offers
              </div>
              <p className="text-2xl font-bold text-white mt-1">{totalPlaced}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
              <p className="text-xs text-slate-400">Study Library</p>
              <p className="text-2xl font-bold text-white mt-1">
                {(data.materials || []).length + (data.questionPapers || []).length}
              </p>
              <p className="text-[11px] text-slate-500">Notes, E-Books & PYQs</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
              <p className="text-xs text-slate-400">Assessments & Attempts</p>
              <p className="text-2xl font-bold text-white mt-1">
                {(data.assessments || []).length} / {(data.assessmentAttempts || []).length}
              </p>
              <p className="text-[11px] text-slate-500">Active Sets / Submissions</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
              <p className="text-xs text-slate-400">Notices & Assignments</p>
              <p className="text-2xl font-bold text-white mt-1">
                {(data.announcements || []).length} / {(data.assignments || []).length}
              </p>
              <p className="text-[11px] text-slate-500">Published Notices / Labs</p>
            </div>
          </div>
          <Link to="/admin/operations" className="btn-secondary w-full text-xs py-2">
            Open Timetable, Announcements & Institutional Reports
          </Link>
        </div>
      </div>
    </div>
  );
}
