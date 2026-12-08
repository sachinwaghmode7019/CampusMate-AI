import { useMemo, useState } from 'react';
import { ShieldAlert, Lock, Send, Paperclip } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem } from '../../services/storageService';
import { sanitizeText, sanitizeMultiline, formatDateTime } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

const CATEGORIES = [
  'Teaching & Conduct',
  'Assessment & Grading Fairness',
  'Scheduling & Lab Access',
  'Communication & Responsiveness',
  'Other Grievance'
];

export default function StudentComplaints() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['complaints', 'users']);

  const [facultyName, setFacultyName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const facultyOptions = useMemo(() => {
    return (data.users || []).filter((u) => u.role === 'faculty');
  }, [data.users]);

  const myComplaints = useMemo(() => {
    return (data.complaints || [])
      .filter((c) => c.studentId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.complaints, user?.id]);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanSubject = sanitizeText(subject, 160);
    const cleanDesc = sanitizeMultiline(description, 2500);

    if (!cleanSubject || !cleanDesc) {
      showToast('Please enter both a subject and detailed description.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await createCollectionItem('complaints', {
        studentId: user.id,
        studentName: user.name,
        department: user.department || 'CSE',
        facultyName: sanitizeText(facultyName, 100) || 'General Faculty Feedback',
        category,
        subject: cleanSubject,
        description: cleanDesc,
        attachmentName: sanitizeText(attachmentName, 150),
        status: 'Pending',
        adminNote: ''
      });
      showToast('Confidential complaint submitted to Administration.');
      setFacultyName('');
      setSubject('');
      setDescription('');
      setAttachmentName('');
    } catch (err) {
      showToast(err?.message || 'Could not submit complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading confidential grievance portal..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Confidential Faculty Complaint System"
        subtitle="Submit academic or faculty-related grievances securely. Complaints are visible strictly to authorized Admins."
      />

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm text-purple-100">
        <Lock className="h-5 w-5 text-purple-300 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">End-to-End Role Confidentiality Enforced</p>
          <p className="text-xs text-purple-200/80 mt-0.5">
            Faculty accounts have zero access to this complaint module. Only authorized College Administrators can review complaints and post resolution updates.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Complaint Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-purple-400" />
            New Confidential Complaint
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Faculty Member / Department (Optional)
            </label>
            <select
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
              className="input-field"
            >
              <option value="">General / Prefer Not to Specify</option>
              {facultyOptions.map((f) => (
                <option key={f.id} value={f.name}>
                  {f.name} ({f.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Complaint Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Concise summary of the issue"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Detailed Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe dates, context, and what resolution you seek..."
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Supporting Document (Optional)
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-navy-950/60 px-3.5 py-2.5 text-xs text-slate-300 cursor-pointer hover:border-purple-500/50">
              <Paperclip className="h-4 w-4 text-purple-400" />
              <span className="truncate">{attachmentName || 'Attach screenshot, PDF, or reference file'}</span>
              <input type="file" onChange={handleFilePick} className="hidden" />
            </label>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting securely...' : 'Submit Confidential Complaint'}
          </button>
        </form>

        {/* Status Tracker */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-white">Your Submitted Complaints ({myComplaints.length})</h2>
          {myComplaints.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title="No complaints filed"
              description="Any confidential complaints you submit will appear here with live status tracking."
            />
          ) : (
            <div className="space-y-3">
              {myComplaints.map((cmp) => (
                <div key={cmp.id} className="glass-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-purple-300">
                        {cmp.category}
                      </span>
                      <h3 className="font-bold text-white mt-0.5">{cmp.subject}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Regarding: {cmp.facultyName || 'General'} • Filed {formatDateTime(cmp.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={cmp.status} />
                  </div>

                  <p className="text-sm text-slate-300 bg-navy-950/60 border border-slate-800/80 rounded-xl p-3">
                    {cmp.description}
                  </p>

                  {cmp.attachmentName && (
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Paperclip className="h-3.5 w-3.5 text-purple-400" />
                      Attachment: {cmp.attachmentName}
                    </p>
                  )}

                  {cmp.adminNote && (
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-100">
                      <span className="font-semibold text-indigo-300">Admin Resolution Update: </span>
                      {cmp.adminNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
