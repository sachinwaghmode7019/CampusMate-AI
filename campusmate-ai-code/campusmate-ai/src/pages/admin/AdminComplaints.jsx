import { useMemo, useState } from 'react';
import { ShieldAlert, Lock, Eye, EyeOff, Paperclip, Save } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { updateCollectionItem } from '../../services/storageService';
import { sanitizeMultiline, formatDateTime } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function AdminComplaints() {
  const { data, loading } = useCampusData(['complaints']);
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('All');
  const [revealIdentity, setRevealIdentity] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');

  const complaints = useMemo(() => {
    return (data.complaints || [])
      .filter((c) => statusFilter === 'All' || c.status === statusFilter)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.complaints, statusFilter]);

  const handleUpdate = async (cmp) => {
    const nextStatus = drafts[cmp.id]?.status || cmp.status;
    const nextNote = sanitizeMultiline(
      drafts[cmp.id]?.adminNote !== undefined ? drafts[cmp.id].adminNote : cmp.adminNote || '',
      1500
    );

    setSavingId(cmp.id);
    try {
      await updateCollectionItem('complaints', cmp.id, {
        status: nextStatus,
        adminNote: nextNote
      });
      showToast(`Complaint updated to "${nextStatus}".`);
    } catch (err) {
      showToast(err?.message || 'Could not update complaint.', 'error');
    } finally {
      setSavingId('');
    }
  };

  if (loading) return <LoadingState message="Loading confidential complaint queue..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Confidential Faculty Complaints Management"
        subtitle="Restricted Admin-only grievance console. Protect student privacy during review and resolution."
        actions={
          <button
            type="button"
            onClick={() => setRevealIdentity((v) => !v)}
            className="btn-secondary text-xs"
          >
            {revealIdentity ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {revealIdentity ? 'Mask Student Names' : 'Reveal Student Identities'}
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-100">
        <div className="flex items-center gap-2.5">
          <Lock className="h-4 w-4 text-rose-300 shrink-0" />
          <span>
            <strong>Strict Confidentiality:</strong> Faculty users have no access to this dashboard or Firestore collection.
          </span>
        </div>
        <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-950 p-1">
          {['All', 'Pending', 'Under Review', 'Resolved'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                statusFilter === tab ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {complaints.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No complaints in this queue"
          description="All confidential cases matching this filter are cleared."
        />
      ) : (
        <div className="space-y-4">
          {complaints.map((cmp) => {
            const currentStatus = drafts[cmp.id]?.status ?? cmp.status;
            const currentNote = drafts[cmp.id]?.adminNote !== undefined ? drafts[cmp.id].adminNote : cmp.adminNote || '';

            return (
              <div key={cmp.id} className="glass-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                      {cmp.category} • {cmp.department}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5">{cmp.subject}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted by:{' '}
                      <span className="text-slate-200 font-medium">
                        {revealIdentity ? cmp.studentName : `Protected Student (${cmp.department})`}
                      </span>{' '}
                      • Regarding: <span className="text-rose-300">{cmp.facultyName}</span> •{' '}
                      {formatDateTime(cmp.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={cmp.status} />
                </div>

                <p className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-sm text-slate-200">
                  {cmp.description}
                </p>

                {cmp.attachmentName && (
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Paperclip className="h-3.5 w-3.5 text-purple-400" />
                    Supporting Document: {cmp.attachmentName}
                  </p>
                )}

                <div className="grid gap-3 sm:grid-cols-4 pt-2 border-t border-slate-800/80 items-end">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Update Status</label>
                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        setDrafts({
                          ...drafts,
                          [cmp.id]: { ...drafts[cmp.id], status: e.target.value }
                        })
                      }
                      className="input-field py-2 text-xs"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Official Resolution Note (Visible to Student)
                    </label>
                    <input
                      type="text"
                      value={currentNote}
                      onChange={(e) =>
                        setDrafts({
                          ...drafts,
                          [cmp.id]: { ...drafts[cmp.id], adminNote: e.target.value }
                        })
                      }
                      placeholder="Add investigation or action taken summary..."
                      className="input-field py-2 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingId === cmp.id}
                    onClick={() => handleUpdate(cmp)}
                    className="btn-primary py-2 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingId === cmp.id ? 'Saving...' : 'Save Resolution'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
