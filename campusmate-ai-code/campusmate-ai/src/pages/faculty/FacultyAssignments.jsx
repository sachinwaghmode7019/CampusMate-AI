import { useMemo, useState } from 'react';
import {
  FileCheck2,
  Plus,
  CheckCircle2,
  CalendarOff,
  Trash2,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import {
  createCollectionItem,
  updateCollectionItem,
  deleteCollectionItem
} from '../../services/storageService';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyAssignments() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData([
    'assignments',
    'assignmentSubmissions',
    'leaveRequests',
    'departments'
  ]);

  const [tab, setTab] = useState('assignments');
  const [form, setForm] = useState({
    title: '',
    subject: user?.subject?.split(',')[0]?.trim() || 'Data Structures & Algorithms',
    department: user?.department || 'CSE',
    semester: 5,
    dueDate: new Date().toISOString().slice(0, 10),
    maxMarks: 25,
    instructions: ''
  });
  const [saving, setSaving] = useState(false);
  const [gradeDrafts, setGradeDrafts] = useState({});

  const myAssignments = useMemo(() => {
    return (data.assignments || [])
      .filter((a) => !user?.department || a.department === user.department || a.facultyId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.assignments, user?.department, user?.id]);

  const submissions = useMemo(() => {
    const myIds = new Set(myAssignments.map((a) => a.id));
    return (data.assignmentSubmissions || [])
      .filter((s) => myIds.has(s.assignmentId))
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  }, [data.assignmentSubmissions, myAssignments]);

  const leaveRequests = useMemo(() => {
    return (data.leaveRequests || [])
      .filter((l) => !user?.department || l.department === user.department)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.leaveRequests, user?.department]);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 150);
    const subject = sanitizeText(form.subject, 120);
    if (!title || !subject) return;
    setSaving(true);
    try {
      await createCollectionItem('assignments', {
        title,
        subject,
        department: form.department,
        semester: Number(form.semester) || 5,
        facultyId: user.id,
        facultyName: user.name,
        dueDate: form.dueDate,
        maxMarks: Number(form.maxMarks) || 25,
        instructions: sanitizeMultiline(form.instructions, 1000),
        status: 'Open'
      });
      await createCollectionItem('notifications', {
        userId: 'student',
        title: `New Assignment: ${subject}`,
        message: `${title} — Due ${form.dueDate}`,
        type: 'assignment',
        link: '/student/assignments',
        readBy: []
      });
      setForm((prev) => ({ ...prev, title: '', instructions: '' }));
      showToast('Assignment published and students notified!');
    } finally {
      setSaving(false);
    }
  };

  const handleEvaluateSubmission = async (sub) => {
    const draft = gradeDrafts[sub.id] || {};
    const marks = Number(draft.marks !== undefined ? draft.marks : sub.marksObtained ?? 0);
    const feedback = sanitizeMultiline(draft.feedback !== undefined ? draft.feedback : sub.feedback || '', 500);
    await updateCollectionItem('assignmentSubmissions', sub.id, {
      marksObtained: marks,
      feedback,
      status: 'Evaluated'
    });
    await createCollectionItem('notifications', {
      userId: sub.studentId,
      title: `Assignment Evaluated: ${sub.subject}`,
      message: `Score: ${marks} marks for "${sub.assignmentTitle}".`,
      type: 'assignment',
      link: '/student/assignments',
      readBy: []
    });
    showToast(`Evaluated ${sub.studentName}'s submission!`);
  };

  const handleLeaveDecision = async (lv, decision) => {
    await updateCollectionItem('leaveRequests', lv.id, {
      status: decision,
      reviewedBy: user.name,
      reviewNote: decision === 'Approved' ? 'Approved by Faculty.' : 'Declined by Faculty.'
    });
    await createCollectionItem('notifications', {
      userId: lv.studentId,
      title: `Leave Application ${decision}`,
      message: `Your ${lv.leaveType} leave (${lv.fromDate} to ${lv.toDate}) was ${decision.toLowerCase()}.`,
      type: 'leave',
      link: '/student/utilities',
      readBy: []
    });
    showToast(`Leave request ${decision.toLowerCase()}.`);
  };

  if (loading) return <LoadingState message="Loading Assignments & Leave Manager..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments, Grading & Leave Approvals"
        subtitle="Create coursework for your classes, evaluate student submissions, and review department leave requests."
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'assignments', label: `Assignments (${myAssignments.length})`, icon: FileCheck2 },
          { key: 'submissions', label: `Evaluate Submissions (${submissions.length})`, icon: Award },
          { key: 'leaves', label: `Leave Requests (${leaveRequests.filter((l) => l.status === 'Pending').length} Pending)`, icon: CalendarOff }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.key
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-700/80 bg-navy-900 text-slate-300 hover:border-blue-500/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CREATE & LIST ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleCreateAssignment} className="lg:col-span-2 glass-card p-5 space-y-3.5 h-fit">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-400" />
              Create Assignment
            </h2>
            <input type="text" required placeholder="Assignment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            <input type="text" required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" />
            <div className="grid grid-cols-2 gap-2.5">
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field text-xs">
                {(data.departments || []).map((d) => <option key={d.id} value={d.code}>{d.code}</option>)}
                <option value="All">All</option>
              </select>
              <select value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })} className="input-field text-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Due Date</label>
                <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="input-field text-xs" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Marks</label>
                <input type="number" min="5" max="100" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} className="input-field text-xs" />
              </div>
            </div>
            <textarea rows={3} placeholder="Instructions & deliverables..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="input-field" />
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Publishing...' : 'Publish Assignment'}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {myAssignments.length === 0 ? (
              <EmptyState icon={FileCheck2} title="No assignments created yet" description="Use the form on the left to assign coursework." />
            ) : (
              myAssignments.map((a) => (
                <div key={a.id} className="glass-card p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <StatusBadge status={a.status === 'Open' ? 'Active' : 'Closed'} />
                      <span className="font-mono text-slate-400">{a.department} • Sem {a.semester} • Due {formatDate(a.dueDate)}</span>
                    </div>
                    <h3 className="font-bold text-white mt-1">{a.title}</h3>
                    <p className="text-xs text-slate-400">{a.subject} • Max Marks: {a.maxMarks}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCollectionItem('assignments', a.id, { status: a.status === 'Open' ? 'Closed' : 'Open' })}
                      className="btn-secondary text-xs py-1 px-2.5"
                    >
                      {a.status === 'Open' ? 'Close' : 'Reopen'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCollectionItem('assignments', a.id)}
                      className="text-rose-400 hover:text-rose-300 p-1.5"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EVALUATE SUBMISSIONS */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <EmptyState icon={Award} title="No student submissions yet" description="Submissions will appear here as students upload coursework." />
          ) : (
            submissions.map((sub) => {
              const draft = gradeDrafts[sub.id] || {};
              return (
                <div key={sub.id} className="glass-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-white">{sub.assignmentTitle}</h3>
                      <p className="text-xs text-slate-400">
                        {sub.studentName} ({sub.rollNo}) • {sub.subject} • Submitted {formatDateTime(sub.submittedAt)}
                      </p>
                    </div>
                    <StatusBadge status={sub.status === 'Evaluated' ? 'Resolved' : 'Pending'} />
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 text-xs text-slate-200">
                    {sub.submissionText}
                    {sub.attachmentName && <p className="mt-1 text-slate-400">File: {sub.attachmentName}</p>}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4 items-end">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Marks</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.marks !== undefined ? draft.marks : sub.marksObtained ?? ''}
                        onChange={(e) => setGradeDrafts({ ...gradeDrafts, [sub.id]: { ...draft, marks: e.target.value } })}
                        className="input-field py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Evaluation Feedback</label>
                      <input
                        type="text"
                        value={draft.feedback !== undefined ? draft.feedback : sub.feedback || ''}
                        onChange={(e) => setGradeDrafts({ ...gradeDrafts, [sub.id]: { ...draft, feedback: e.target.value } })}
                        placeholder="Remarks on correctness, code structure, or improvements"
                        className="input-field py-2 text-xs"
                      />
                    </div>
                    <button type="button" onClick={() => handleEvaluateSubmission(sub)} className="btn-primary text-xs py-2">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Save Grade
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: LEAVE APPROVALS */}
      {tab === 'leaves' && (
        <div className="space-y-3">
          {leaveRequests.length === 0 ? (
            <EmptyState icon={CalendarOff} title="No leave requests" description="Student leave requests in your department will appear here." />
          ) : (
            leaveRequests.map((lv) => (
              <div key={lv.id} className="glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-white">{lv.studentName}</span>
                    <span className="font-mono text-blue-300">{lv.rollNo}</span>
                    <StatusBadge status={lv.status === 'Approved' ? 'Resolved' : lv.status === 'Rejected' ? 'Absent' : 'Pending'} />
                  </div>
                  <p className="text-xs text-slate-300">
                    {lv.leaveType} • {formatDate(lv.fromDate)} to {formatDate(lv.toDate)}
                  </p>
                  <p className="text-xs text-slate-400">{lv.reason}</p>
                </div>
                {lv.status === 'Pending' && (
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={() => handleLeaveDecision(lv, 'Approved')} className="btn-primary text-xs py-1.5 px-3">
                      Approve
                    </button>
                    <button type="button" onClick={() => handleLeaveDecision(lv, 'Rejected')} className="btn-danger text-xs py-1.5 px-3">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
