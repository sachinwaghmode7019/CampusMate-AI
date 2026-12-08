import { useMemo, useState } from 'react';
import { FileCheck2, Send, CheckCircle2, Clock, Paperclip } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem } from '../../services/storageService';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function StudentAssignments() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['assignments', 'assignmentSubmissions']);

  const [filter, setFilter] = useState('all');
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const assignments = useMemo(() => {
    return (data.assignments || [])
      .filter((a) => !user?.department || a.department === user.department || a.department === 'All')
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  }, [data.assignments, user?.department]);

  const mySubmissions = useMemo(() => {
    const map = {};
    (data.assignmentSubmissions || [])
      .filter((s) => s.studentId === user?.id)
      .forEach((s) => {
        map[s.assignmentId] = s;
      });
    return map;
  }, [data.assignmentSubmissions, user?.id]);

  const filtered = assignments.filter((a) => {
    const sub = mySubmissions[a.id];
    if (filter === 'pending') return !sub && a.status !== 'Closed';
    if (filter === 'submitted') return Boolean(sub);
    return true;
  });

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    const cleanText = sanitizeMultiline(submissionText, 3000);
    if (!cleanText) {
      showToast('Please enter your solution notes or submission summary.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await createCollectionItem('assignmentSubmissions', {
        assignmentId: activeAssignment.id,
        assignmentTitle: activeAssignment.title,
        subject: activeAssignment.subject,
        studentId: user.id,
        studentName: user.name,
        rollNo: user.rollNo || '',
        submissionText: cleanText,
        attachmentName: sanitizeText(attachmentName, 140),
        marksObtained: null,
        feedback: '',
        status: 'Submitted',
        submittedAt: new Date().toISOString()
      });
      await createCollectionItem('notifications', {
        userId: activeAssignment.facultyId || 'faculty',
        title: `Assignment Submitted by ${user.name}`,
        message: `${activeAssignment.title} (${user.rollNo || 'Student'})`,
        type: 'assignment',
        link: '/faculty/assignments',
        readBy: []
      });
      showToast('Assignment submitted for faculty evaluation!');
      setActiveAssignment(null);
      setSubmissionText('');
      setAttachmentName('');
    } catch (err) {
      showToast(err?.message || 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading assignments..." />;

  const pendingCount = assignments.filter((a) => !mySubmissions[a.id] && a.status !== 'Closed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Assignments & Lab Submissions"
        subtitle="Track upcoming deadlines, submit coursework, and view faculty evaluations."
        actions={
          <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-900 p-1 text-xs">
            {[
              { id: 'all', label: `All (${assignments.length})` },
              { id: 'pending', label: `Pending (${pendingCount})` },
              { id: 'submitted', label: `Submitted (${Object.keys(mySubmissions).length})` }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  filter === t.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No assignments in this category"
          description="You are caught up on coursework in this filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((asgn) => {
            const sub = mySubmissions[asgn.id];
            return (
              <div key={asgn.id} className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">
                        {asgn.subject}
                      </span>
                      <span className="font-mono text-slate-400">
                        {asgn.department} • Sem {asgn.semester} • Max Marks: {asgn.maxMarks}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-white">{asgn.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Assigned by {asgn.facultyName} • Due: <span className="font-mono text-amber-300">{formatDate(asgn.dueDate)}</span>
                    </p>
                  </div>

                  {sub ? (
                    <StatusBadge status={sub.status === 'Evaluated' ? 'Resolved' : 'Present'} />
                  ) : (
                    <StatusBadge status={asgn.status === 'Closed' ? 'Closed' : 'Pending'} />
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{asgn.instructions}</p>

                {sub ? (
                  <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Submitted on {formatDateTime(sub.submittedAt)}
                      </span>
                      {sub.status === 'Evaluated' && (
                        <span className="font-mono font-bold text-blue-300">
                          Grade: {sub.marksObtained} / {asgn.maxMarks}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300">{sub.submissionText}</p>
                    {sub.attachmentName && (
                      <p className="text-slate-400">Attachment: {sub.attachmentName}</p>
                    )}
                    {sub.feedback && (
                      <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-blue-200">
                        Faculty Feedback: {sub.feedback}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      Pending submission
                    </span>
                    <button
                      type="button"
                      disabled={asgn.status === 'Closed'}
                      onClick={() => {
                        setActiveAssignment(asgn);
                        setSubmissionText('');
                        setAttachmentName('');
                      }}
                      className="btn-primary text-xs py-2"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Coursework
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title="Submit Course Assignment"
        subtitle={activeAssignment ? `${activeAssignment.title} (${activeAssignment.subject})` : ''}
      >
        <form onSubmit={handleSubmitAssignment} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Solution Summary / Code Explanation / Repository Link
            </label>
            <textarea
              rows={5}
              required
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Summarize your implementation, complexity analysis, and attach your lab report..."
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Attach File Metadata (Optional)</label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-navy-950/60 px-3.5 py-2.5 text-xs text-slate-300 cursor-pointer">
              <Paperclip className="h-4 w-4 text-blue-400" />
              <span className="truncate">{attachmentName || 'Select PDF, ZIP, or source file'}</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setAttachmentName(`${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`);
                }}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setActiveAssignment(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
