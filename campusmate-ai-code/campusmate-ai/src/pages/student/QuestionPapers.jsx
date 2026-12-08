import { useMemo, useState } from 'react';
import { FileText, Search, Eye, Download, Calendar } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function QuestionPapers() {
  const { data, loading } = useCampusData(['questionPapers', 'departments']);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [semester, setSemester] = useState('All');
  const [year, setYear] = useState('All');
  const [previewPaper, setPreviewPaper] = useState(null);

  const years = useMemo(() => {
    const set = new Set((data.questionPapers || []).map((p) => String(p.year)));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [data.questionPapers]);

  const papers = useMemo(() => {
    return (data.questionPapers || [])
      .filter((p) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          p.title?.toLowerCase().includes(q) ||
          p.subject?.toLowerCase().includes(q) ||
          p.subjectCode?.toLowerCase().includes(q) ||
          p.university?.toLowerCase().includes(q) ||
          p.pattern?.toLowerCase().includes(q);
        const matchDept = dept === 'All' || p.department === dept;
        const matchSem = semester === 'All' || String(p.semester) === semester;
        const matchYear = year === 'All' || String(p.year) === year;
        return matchSearch && matchDept && matchSem && matchYear;
      })
      .sort((a, b) => Number(b.year) - Number(a.year));
  }, [data.questionPapers, search, dept, semester, year]);

  const handleDownload = (paper) => {
    if (paper.fileUrl && paper.fileUrl.startsWith('http')) {
      window.open(paper.fileUrl, '_blank', 'noopener,noreferrer');
      showToast(`Opening ${paper.title}`);
      return;
    }
    downloadAsPdf({
      filename: `${paper.subject.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${paper.year}.pdf`,
      title: paper.title,
      subtitle: `${paper.department} | Semester ${paper.semester} | ${paper.examType} | ${paper.year}`,
      lines: [
        `Max Marks: ${paper.maxMarks || 100}    Duration: ${paper.duration || '3 Hours'}`,
        '------------------------------------------------------------------------------',
        ...(paper.content ? paper.content.split('\n') : ['Question paper content unavailable.'])
      ]
    });
    showToast(`Downloaded "${paper.title}.pdf"`);
  };

  if (loading) return <LoadingState message="Loading previous year question papers..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Previous Year Question Papers"
        subtitle="Preview exam patterns and download past SPPU (2016–2025) & institutional question papers across AIDS, AIML, and engineering branches."
      />

      {/* Quick SPPU Branch Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'All', label: `All Papers (${(data.questionPapers || []).length})` },
          {
            key: 'AIDS',
            label: `SPPU AIDS — Last 10 Yrs (${(data.questionPapers || []).filter((p) => p.department === 'AIDS').length})`
          },
          {
            key: 'AIML',
            label: `SPPU AIML — Last 10 Yrs (${(data.questionPapers || []).filter((p) => p.department === 'AIML').length})`
          },
          {
            key: 'CSE',
            label: `CSE (${(data.questionPapers || []).filter((p) => p.department === 'CSE').length})`
          }
        ].map((pill) => (
          <button
            key={pill.key}
            type="button"
            onClick={() => setDept(pill.key)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              dept === pill.key
                ? 'border-blue-500 bg-blue-600 text-white'
                : 'border-slate-700/80 bg-navy-900 text-slate-300 hover:border-blue-500/40'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search paper, subject, SPPU, or code..."
            className="input-field pl-10"
          />
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} className="input-field">
          <option value="All">All Departments</option>
          {(data.departments || []).map((d) => (
            <option key={d.id} value={d.code}>
              {d.code}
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
        <select value={year} onChange={(e) => setYear(e.target.value)} className="input-field">
          <option value="All">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {/* Papers List */}
      {papers.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No question papers found"
          description="Try selecting a different year, semester, or department."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {papers.map((paper) => (
            <div key={paper.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={paper.examType || 'End-Semester'} />
                    {paper.university && (
                      <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">
                        {paper.university} {paper.pattern ? `• ${paper.pattern}` : ''}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-purple-300 shrink-0">
                    <Calendar className="h-3.5 w-3.5" />
                    {paper.year}
                  </span>
                </div>
                <h3 className="font-bold text-white">{paper.title}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  {paper.department} • Semester {paper.semester} • {paper.subject}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Max Marks: <span className="text-slate-200 font-medium">{paper.maxMarks || 100}</span> • Duration:{' '}
                  <span className="text-slate-200 font-medium">{paper.duration || '3 Hours'}</span>
                </p>
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setPreviewPaper(paper)}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(paper)}
                  className="btn-primary flex-1 text-xs py-2"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PDF Paper Preview Modal */}
      <Modal
        open={Boolean(previewPaper)}
        onClose={() => setPreviewPaper(null)}
        title="Question Paper Preview"
        subtitle={previewPaper ? `${previewPaper.subject} • ${previewPaper.year}` : ''}
        maxWidth="max-w-3xl"
      >
        {previewPaper && (
          <div className="space-y-4">
            <div className="rounded-xl bg-white text-slate-900 p-6 shadow-inner font-sans text-sm whitespace-pre-wrap leading-relaxed">
              {previewPaper.content || 'No paper text preview available.'}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPreviewPaper(null)} className="btn-secondary">
                Close
              </button>
              <button type="button" onClick={() => handleDownload(previewPaper)} className="btn-primary">
                <Download className="h-4 w-4" />
                Download Official PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
