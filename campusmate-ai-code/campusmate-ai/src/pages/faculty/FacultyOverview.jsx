import { Link } from 'react-router-dom';
import { Users, CalendarCheck, MessageSquare, BookOpen, FileText, Award, ArrowRight, ClipboardCheck, FileCheck2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { PageHeader, StatCard, LoadingState, StatusBadge } from '../../components/common/UIPrimitives';
import { formatDateTime } from '../../utils/validators';

export default function FacultyOverview() {
  const { user } = useAuth();
  const { data, loading } = useCampusData(['users', 'subjects', 'messages', 'materials', 'questionPapers', 'attendance', 'assessments', 'assessmentAttempts']);

  if (loading) return <LoadingState message="Loading faculty workspace..." />;

  const students = (data.users || []).filter(
    (u) => u.role === 'student' && (!user?.department || u.department === user.department || user.department === 'All')
  );
  const mySubjects = (data.subjects || []).filter(
    (s) => s.facultyId === user?.id || s.department === user?.department
  );
  const myMessages = (data.messages || []).filter((m) => m.facultyId === user?.id);
  const pendingDoubts = myMessages.filter((m) => m.status === 'Pending');
  const myMaterials = (data.materials || []).filter((m) => m.uploadedBy === user?.id);
  const myPapers = (data.questionPapers || []).filter((p) => p.uploadedBy === user?.id);
  const activeAssessments = (data.assessments || []).filter((a) => a.status !== 'Closed');
  const totalAssessmentSubmissions = (data.assessmentAttempts || []).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name || 'Faculty'}`}
        subtitle={`${user?.designation || 'Faculty'} • ${user?.department || 'Department'} • ${user?.subject || ''}`}
        actions={
          <Link to="/faculty/attendance" className="btn-primary">
            <CalendarCheck className="h-4 w-4" />
            Mark Today&apos;s Attendance
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assigned Students"
          value={students.length}
          subtitle={`${user?.department || 'Dept'} active students`}
          icon={Users}
          accent="purple"
        />
        <StatCard
          title="Pending Doubts"
          value={pendingDoubts.length}
          subtitle={`${myMessages.length} total student messages`}
          icon={MessageSquare}
          accent={pendingDoubts.length > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          title="Active Assessments"
          value={activeAssessments.length}
          subtitle={`${totalAssessmentSubmissions} student submissions recorded`}
          icon={ClipboardCheck}
          accent="sky"
        />
        <StatCard
          title="Uploads Shared"
          value={myMaterials.length + myPapers.length}
          subtitle={`${myMaterials.length} Notes • ${myPapers.length} PYQs`}
          icon={BookOpen}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Doubts Inbox Preview */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Student Doubts</h2>
            <Link to="/faculty/messages" className="text-xs font-medium text-purple-400 hover:text-purple-300">
              Open Inbox
            </Link>
          </div>
          {myMessages.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No student doubts assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {myMessages.slice(0, 4).map((msg) => (
                <div key={msg.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">{msg.topic}</span>
                    <StatusBadge status={msg.status} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {msg.studentName} ({msg.studentRollNo || 'Student'}) • {formatDateTime(msg.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Faculty Tools */}
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-base font-bold text-white mb-2">Faculty Quick Actions</h2>
          {[
            { to: '/faculty/assessments', icon: ClipboardCheck, title: 'Manage Academic Assessments', desc: 'Create assessments, upload MCQs & review class performance' },
            { to: '/faculty/assignments', icon: FileCheck2, title: 'Assignments, Grading & Leaves', desc: 'Publish coursework, evaluate submissions & approve leaves' },
            { to: '/faculty/attendance', icon: CalendarCheck, title: 'Mark Daily Attendance & Remarks', desc: 'Record Present/Absent & feedback' },
            { to: '/faculty/marks', icon: Award, title: 'Enter Semester Marks', desc: 'Publish internal & external scores' },
            { to: '/faculty/materials', icon: BookOpen, title: 'Upload E-Books & Notes', desc: 'Share subject study materials' },
            { to: '/faculty/papers', icon: FileText, title: 'Upload Question Papers', desc: 'Add PYQs for exam prep' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-navy-950/60 p-3.5 hover:border-purple-500/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
