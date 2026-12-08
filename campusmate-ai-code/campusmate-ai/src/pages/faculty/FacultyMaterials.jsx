import { useMemo, useState } from 'react';
import { BookOpen, Upload, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, deleteCollectionItem } from '../../services/storageService';
import { sanitizeText, sanitizeMultiline, formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyMaterials() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['materials', 'departments']);

  const [form, setForm] = useState({
    title: '',
    type: 'E-Notes',
    department: user?.department || 'CSE',
    semester: '5',
    subject: '',
    description: '',
    content: '',
    fileUrl: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const myUploads = useMemo(() => {
    return (data.materials || []).filter((m) => m.uploadedBy === user?.id);
  }, [data.materials, user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 150);
    const subject = sanitizeText(form.subject, 100);
    const description = sanitizeMultiline(form.description, 800);
    const content = sanitizeMultiline(form.content, 5000);

    if (!title || !subject) {
      showToast('Title and Subject are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await createCollectionItem('materials', {
        title,
        type: form.type,
        department: form.department,
        semester: Number(form.semester),
        subject,
        author: user.name,
        uploadedBy: user.id,
        fileSize: content ? `${Math.max(120, Math.round(content.length / 4))} KB` : 'PDF Link',
        description: description || `${form.type} for ${subject}`,
        content: content || `Downloadable reference available for ${title}.`,
        fileUrl: sanitizeText(form.fileUrl, 400)
      });
      showToast(`${form.type} published to Student Library!`);
      setForm((prev) => ({ ...prev, title: '', subject: '', description: '', content: '', fileUrl: '' }));
    } catch (err) {
      showToast(err?.message || 'Failed to upload material.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteCollectionItem('materials', id);
    showToast('Study material removed.', 'info');
  };

  if (loading) return <LoadingState message="Loading study materials manager..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload E-Books & Digital Notes"
        subtitle="Publish lecture notes, textbooks, and study modules directly to student portals."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Upload className="h-5 w-5 text-purple-400" />
            New Study Resource
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Resource Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Unit 3 Dynamic Programming Notes"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Format</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field text-xs"
              >
                <option value="E-Notes">E-Notes</option>
                <option value="E-Book">E-Book</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Dept</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field text-xs"
              >
                {(data.departments || []).map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Sem</label>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="input-field text-xs"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Subject Name</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Data Structures & Algorithms"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Short Summary</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Key chapters or topics covered..."
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Notes Content (Rendered in Reader & Generated PDF)
            </label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Paste module notes, formulas, or key definitions..."
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              External PDF URL (Optional)
            </label>
            <input
              type="url"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="https://..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Upload className="h-4 w-4" />
            {submitting ? 'Publishing...' : 'Publish Study Material'}
          </button>
        </form>

        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-white">Your Uploaded Materials ({myUploads.length})</h2>
          {myUploads.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No uploads yet"
              description="Publish your first E-Note or E-Book using the form."
            />
          ) : (
            <div className="space-y-3">
              {myUploads.map((item) => (
                <div key={item.id} className="glass-card p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.type} />
                      <span className="text-xs font-mono text-slate-400">
                        {item.department} • Sem {item.semester}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-purple-300">{item.subject}</p>
                    <p className="text-xs text-slate-400">{item.description}</p>
                    <p className="text-[11px] text-slate-500">Uploaded {formatDate(item.createdAt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="btn-danger px-2.5 py-2 text-xs shrink-0"
                    title="Delete material"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
