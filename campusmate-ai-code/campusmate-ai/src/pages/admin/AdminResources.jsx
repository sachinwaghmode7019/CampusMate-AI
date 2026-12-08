import { useMemo, useState } from 'react';
import { BookOpen, FileText, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { createCollectionItem, deleteCollectionItem } from '../../services/storageService';
import { sanitizeText, sanitizeMultiline, formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function AdminResources() {
  const { user } = useAuth();
  const { data, loading } = useCampusData(['materials', 'questionPapers', 'departments']);
  const { showToast } = useToast();

  const [tab, setTab] = useState('materials');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    department: 'CSE',
    semester: '5',
    subject: '',
    type: 'E-Notes',
    year: '2025',
    examType: 'End-Semester',
    description: '',
    content: ''
  });

  const list = useMemo(() => {
    const source = tab === 'materials' ? data.materials || [] : data.questionPapers || [];
    const q = search.toLowerCase();
    return source.filter(
      (item) =>
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.subject?.toLowerCase().includes(q) ||
        item.department?.toLowerCase().includes(q)
    );
  }, [tab, data.materials, data.questionPapers, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 150);
    const subject = sanitizeText(form.subject, 120);
    if (!title || !subject) {
      showToast('Title and subject are required.', 'error');
      return;
    }

    if (tab === 'materials') {
      await createCollectionItem('materials', {
        title,
        type: form.type,
        department: form.department,
        semester: Number(form.semester),
        subject,
        author: user?.name || 'Admin',
        uploadedBy: user?.id || 'adm-1',
        fileSize: 'PDF',
        description: sanitizeMultiline(form.description, 600),
        content: sanitizeMultiline(form.content, 4000) || title
      });
      showToast('Study material published.');
    } else {
      await createCollectionItem('questionPapers', {
        title,
        department: form.department,
        semester: Number(form.semester),
        subject,
        year: Number(form.year) || 2025,
        examType: form.examType,
        maxMarks: 100,
        duration: '3 Hours',
        uploadedBy: user?.id || 'adm-1',
        content: sanitizeMultiline(form.content, 5000) || title
      });
      showToast('Question paper published.');
    }
    setModalOpen(false);
    setForm((prev) => ({ ...prev, title: '', subject: '', description: '', content: '' }));
  };

  if (loading) return <LoadingState message="Loading study materials & question papers..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Study Materials & Question Papers"
        subtitle="Add, review, or remove E-Books, E-Notes, and PYQs across all departments."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add {tab === 'materials' ? 'Material' : 'Question Paper'}
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-900 p-1">
          <button
            type="button"
            onClick={() => setTab('materials')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'materials' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            E-Books & Notes ({(data.materials || []).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('papers')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'papers' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Question Papers ({(data.questionPapers || []).length})
          </button>
        </div>

        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, subject, dept..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState title="No resources found" description="Try another search query or add a new item." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((item) => (
            <div key={item.id} className="glass-card p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StatusBadge status={tab === 'materials' ? item.type : item.examType} />
                  <span className="text-xs font-mono text-slate-400">
                    {item.department} • Sem {item.semester} {item.year ? `• ${item.year}` : ''}
                  </span>
                </div>
                <h3 className="font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-purple-300">{item.subject}</p>
                <p className="text-[11px] text-slate-500">
                  {item.author ? `By ${item.author} • ` : ''}
                  {formatDate(item.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteCollectionItem(tab === 'materials' ? 'materials' : 'questionPapers', item.id);
                  showToast('Item deleted.', 'info');
                }}
                className="btn-danger px-2.5 py-2 text-xs shrink-0"
                title="Delete item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={tab === 'materials' ? 'Publish Study Material' : 'Publish Question Paper'}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Dept</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                {(data.departments || []).map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Semester</label>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>
            {tab === 'materials' ? (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input-field"
                >
                  <option value="E-Notes">E-Notes</option>
                  <option value="E-Book">E-Book</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="input-field"
                />
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input-field"
            />
          </div>
          {tab === 'materials' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Content / Questions</label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
