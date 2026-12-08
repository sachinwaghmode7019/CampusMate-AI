import { useMemo, useState } from 'react';
import { FileText, Upload, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, deleteCollectionItem } from '../../services/storageService';
import { sanitizeText, sanitizeMultiline } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyPapers() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['questionPapers', 'departments']);

  const [form, setForm] = useState({
    title: '',
    department: user?.department || 'CSE',
    semester: '5',
    subject: '',
    year: '2025',
    examType: 'End-Semester',
    maxMarks: '100',
    duration: '3 Hours',
    content: '',
    fileUrl: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const myPapers = useMemo(() => {
    return (data.questionPapers || []).filter((p) => p.uploadedBy === user?.id);
  }, [data.questionPapers, user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 160);
    const subject = sanitizeText(form.subject, 120);
    const content = sanitizeMultiline(form.content, 6000);

    if (!title || !subject) {
      showToast('Title and Subject are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await createCollectionItem('questionPapers', {
        title,
        department: form.department,
        semester: Number(form.semester),
        subject,
        year: Number(form.year) || 2025,
        examType: form.examType,
        maxMarks: Number(form.maxMarks) || 100,
        duration: sanitizeText(form.duration, 40) || '3 Hours',
        uploadedBy: user.id,
        content: content || `Examination Paper: ${title}\nSubject: ${subject}`,
        fileUrl: sanitizeText(form.fileUrl, 400)
      });
      showToast('Question paper published to PYQ Archive!');
      setForm((prev) => ({ ...prev, title: '', subject: '', content: '', fileUrl: '' }));
    } catch (err) {
      showToast(err?.message || 'Failed to upload question paper.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading question papers manager..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Previous Year Question Papers"
        subtitle="Provide past exam papers with marking schemes so students can practice effectively."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Upload className="h-5 w-5 text-purple-400" />
            Add Question Paper
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Paper Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., CS503 Operating Systems — End Sem"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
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
              <label className="block text-xs font-medium text-slate-300 mb-1">Semester</label>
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
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
              <input
                type="number"
                min="2015"
                max="2030"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="input-field text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Operating Systems"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Exam Type</label>
              <select
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
                className="input-field text-xs"
              >
                <option value="End-Semester">End-Sem</option>
                <option value="Mid-Semester">Mid-Sem</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Marks</label>
              <input
                type="number"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="input-field text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="input-field text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Questions / Paper Text</label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Q1. (a) ... (10 Marks)"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Upload className="h-4 w-4" />
            {submitting ? 'Uploading...' : 'Publish Question Paper'}
          </button>
        </form>

        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-white">Your Uploaded Papers ({myPapers.length})</h2>
          {myPapers.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No question papers uploaded yet"
              description="Use the form on the left to upload your first past paper."
            />
          ) : (
            <div className="space-y-3">
              {myPapers.map((paper) => (
                <div key={paper.id} className="glass-card p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={paper.examType} />
                      <span className="text-xs font-mono text-purple-300">{paper.year}</span>
                      <span className="text-xs text-slate-400">
                        {paper.department} • Sem {paper.semester}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white">{paper.title}</h3>
                    <p className="text-xs text-slate-400">
                      {paper.subject} • {paper.maxMarks} Marks • {paper.duration}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCollectionItem('questionPapers', paper.id);
                      showToast('Question paper deleted.', 'info');
                    }}
                    className="btn-danger px-2.5 py-2 text-xs shrink-0"
                    title="Delete paper"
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
