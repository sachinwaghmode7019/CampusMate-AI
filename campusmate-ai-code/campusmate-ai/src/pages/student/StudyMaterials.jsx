import { useMemo, useState } from 'react';
import { BookOpen, Search, Download, Eye, FileText } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { formatDate } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function StudyMaterials() {
  const { data, loading } = useCampusData(['materials', 'departments']);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [semester, setSemester] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [previewItem, setPreviewItem] = useState(null);

  const materials = useMemo(() => {
    return (data.materials || []).filter((item) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.subject?.toLowerCase().includes(q) ||
        item.author?.toLowerCase().includes(q);
      const matchDept = dept === 'All' || item.department === dept;
      const matchSem = semester === 'All' || String(item.semester) === semester;
      const matchType = typeFilter === 'All' || item.type === typeFilter;
      return matchSearch && matchDept && matchSem && matchType;
    });
  }, [data.materials, search, dept, semester, typeFilter]);

  const handleDownload = (item) => {
    if (item.fileUrl && item.fileUrl.startsWith('http')) {
      window.open(item.fileUrl, '_blank', 'noopener,noreferrer');
      showToast(`Opening ${item.title}`);
      return;
    }
    downloadAsPdf({
      filename: `${item.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`,
      title: item.title,
      subtitle: `${item.department} | Semester ${item.semester} | ${item.subject} | By ${item.author}`,
      lines: [
        `Resource Type: ${item.type}`,
        `Subject: ${item.subject}`,
        `Department: ${item.department} (Semester ${item.semester})`,
        `Author / Faculty: ${item.author}`,
        '',
        'Overview:',
        item.description || '',
        '',
        'Study Content:',
        ...(item.content ? item.content.split('\n') : ['Refer to classroom lecture notes.'])
      ]
    });
    showToast(`Downloaded "${item.title}.pdf"`);
  };

  if (loading) return <LoadingState message="Loading E-Books & E-Notes library..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="E-Books & Digital E-Notes"
        subtitle="Downloadable PDF textbooks, lecture modules, and exam-ready notes organized by department & semester."
      />

      {/* Filter Bar */}
      <div className="glass-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, subject, or author..."
            className="input-field pl-10"
          />
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} className="input-field">
          <option value="All">All Departments</option>
          {(data.departments || []).map((d) => (
            <option key={d.id} value={d.code}>
              {d.code} — {d.name}
            </option>
          ))}
        </select>
        <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input-field">
          <option value="All">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={String(s)}>
              Semester {s}
            </option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field">
          <option value="All">All Formats</option>
          <option value="E-Book">E-Books</option>
          <option value="E-Notes">E-Notes</option>
        </select>
      </div>

      {/* Material Grid */}
      {materials.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No study materials match"
          description="Try clearing your filters or ask your faculty to upload notes for this subject."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {materials.map((item) => (
            <div key={item.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <StatusBadge status={item.type} />
                  <span className="text-xs font-mono text-slate-400">
                    {item.department} • Sem {item.semester}
                  </span>
                </div>
                <h3 className="font-bold text-white leading-snug">{item.title}</h3>
                <p className="mt-1 text-xs font-medium text-purple-300">{item.subject}</p>
                <p className="mt-2.5 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>By {item.author}</span>
                  <span>
                    {item.fileSize || 'PDF'} • {formatDate(item.createdAt)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="btn-secondary flex-1 text-xs py-2"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Read Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    className="btn-primary flex-1 text-xs py-2"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title}
        subtitle={`${previewItem?.department} • Semester ${previewItem?.semester} • ${previewItem?.subject}`}
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 bg-navy-950/70 rounded-xl p-3 border border-slate-800">
              <span>Author: {previewItem.author}</span>
              <span>Uploaded: {formatDate(previewItem.createdAt)}</span>
            </div>
            <p className="text-sm text-slate-300">{previewItem.description}</p>
            <div className="rounded-xl bg-navy-950 border border-slate-800 p-4 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-2">
                <FileText className="h-4 w-4" />
                Digital Study Content
              </div>
              {previewItem.content || 'PDF attachment available via Download.'}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPreviewItem(null)} className="btn-secondary">
                Close
              </button>
              <button type="button" onClick={() => handleDownload(previewItem)} className="btn-primary">
                <Download className="h-4 w-4" />
                Download PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
