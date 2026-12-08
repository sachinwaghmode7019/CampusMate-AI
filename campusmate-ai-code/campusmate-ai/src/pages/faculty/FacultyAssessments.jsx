import { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Plus,
  Upload,
  Calendar,
  BarChart3,
  Trash2,
  Edit3,
  CheckCircle2,
  Eye,
  BookOpen,
  Users,
  Download,
  FileUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import {
  createCollectionItem,
  updateCollectionItem,
  deleteCollectionItem
} from '../../services/storageService';
import { ASSESSMENT_QUESTION_BANK } from '../../data/assessmentData';
import {
  ASSESSMENT_SUBJECTS,
  DIFFICULTY_LEVELS,
  exportAttemptsToCsv,
  formatDurationLabel,
  getLocalDateKey,
  parseBulkQuestions
} from '../../utils/assessmentUtils';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { LoadingState, Modal } from '../../components/common/UIPrimitives';
import { SubjectAccuracyChartCard } from '../../components/common/SvgCharts';

const EMPTY_FORM = () => ({
  id: null,
  title: '',
  subject: 'Machine Learning',
  difficulty: 'Intermediate',
  type: 'Daily Assessment',
  department: 'CSE',
  semester: 5,
  durationMinutes: 20,
  marksPerQuestion: 1,
  negativeMarking: 0,
  scheduledDate: getLocalDateKey(new Date()),
  status: 'Active',
  instructions: 'Answer all multiple-choice questions within the allotted duration. Review flagged questions before final submission.',
  questions: []
});

const EMPTY_QUESTION = () => ({
  question: '',
  codeSnippet: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  topic: '',
  explanation: '',
  marks: 1
});

export default function FacultyAssessments() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['assessments', 'assessmentAttempts', 'users', 'departments']);

  const [activeTab, setActiveTab] = useState('directory');
  const [form, setForm] = useState(EMPTY_FORM);
  const [newQ, setNewQ] = useState(EMPTY_QUESTION);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [bulkText, setBulkText] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  // Analytics filters
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [inspectAttempt, setInspectAttempt] = useState(null);

  const assessments = data.assessments || [];
  const attempts = data.assessmentAttempts || [];
  const departments = data.departments || [];

  const filteredAttempts = useMemo(() => {
    return attempts
      .filter((a) => {
        if (selectedAssessmentId !== 'All' && a.assessmentId !== selectedAssessmentId) return false;
        if (deptFilter !== 'All' && a.department !== deptFilter) return false;
        return true;
      })
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  }, [attempts, selectedAssessmentId, deptFilter]);

  const classStats = useMemo(() => {
    const count = filteredAttempts.length;
    if (!count) {
      return {
        submissions: 0,
        meanScore: 0,
        meanAccuracy: 0,
        highest: 0,
        passRate: 0,
        avgDuration: 0
      };
    }
    const meanScore = Number(
      (filteredAttempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / count).toFixed(1)
    );
    const meanAccuracy = Number(
      (filteredAttempts.reduce((s, a) => s + (Number(a.accuracy) || 0), 0) / count).toFixed(1)
    );
    const highest = Math.max(...filteredAttempts.map((a) => Number(a.percentage) || 0));
    const passed = filteredAttempts.filter((a) => (Number(a.percentage) || 0) >= 40).length;
    const passRate = Number(((passed / count) * 100).toFixed(1));
    const avgDuration = Math.round(
      filteredAttempts.reduce((s, a) => s + (Number(a.timeSpentSeconds) || 0), 0) / count
    );
    return { submissions: count, meanScore, meanAccuracy, highest, passRate, avgDuration };
  }, [filteredAttempts]);

  const scoreDistribution = useMemo(() => {
    const bands = [
      { label: 'Distinction (85–100%)', count: 0, color: 'bg-blue-500' },
      { label: 'First Class (70–84%)', count: 0, color: 'bg-blue-400/70' },
      { label: 'Pass (40–69%)', count: 0, color: 'bg-slate-400' },
      { label: 'Below Benchmark (<40%)', count: 0, color: 'bg-amber-500/80' }
    ];
    filteredAttempts.forEach((a) => {
      const pct = Number(a.percentage) || 0;
      if (pct >= 85) bands[0].count += 1;
      else if (pct >= 70) bands[1].count += 1;
      else if (pct >= 40) bands[2].count += 1;
      else bands[3].count += 1;
    });
    return bands;
  }, [filteredAttempts]);

  const subjectClassPerformance = useMemo(() => {
    const map = {};
    filteredAttempts.forEach((a) => {
      const sub = a.subject || 'General';
      if (!map[sub]) map[sub] = { label: sub, sum: 0, count: 0 };
      map[sub].sum += Number(a.accuracy) || 0;
      map[sub].count += 1;
    });
    return Object.values(map).map((item) => ({
      label: item.label,
      value: Number((item.sum / item.count).toFixed(1)),
      meta: `${item.count} submission${item.count > 1 ? 's' : ''}`
    }));
  }, [filteredAttempts]);

  const questionErrorAnalysis = useMemo(() => {
    if (selectedAssessmentId === 'All') return [];
    const asm = assessments.find((a) => a.id === selectedAssessmentId);
    if (!asm?.questions?.length || !filteredAttempts.length) return [];

    return asm.questions.map((q, idx) => {
      let correct = 0;
      let total = 0;
      filteredAttempts.forEach((att) => {
        const sel = att.answers?.[q.id];
        if (sel !== undefined && sel !== null && sel !== '') {
          total += 1;
          if (Number(sel) === Number(q.correctIndex)) correct += 1;
        }
      });
      const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      return {
        index: idx + 1,
        topic: q.topic || asm.subject,
        question: q.question,
        attempts: total,
        correctRate: pct
      };
    });
  }, [selectedAssessmentId, assessments, filteredAttempts]);

  const handleOpenEdit = (asm) => {
    setForm({
      id: asm.id,
      title: asm.title || '',
      subject: asm.subject || 'Machine Learning',
      difficulty: asm.difficulty || 'Intermediate',
      type: asm.type || 'Daily Assessment',
      department: asm.department || 'CSE',
      semester: asm.semester || 5,
      durationMinutes: asm.durationMinutes || 20,
      marksPerQuestion: asm.marksPerQuestion || 1,
      negativeMarking: asm.negativeMarking || 0,
      scheduledDate: asm.scheduledDate || getLocalDateKey(new Date()),
      status: asm.status || 'Active',
      instructions: asm.instructions || '',
      questions: (asm.questions || []).map((q) => ({ ...q }))
    });
    setEditingQuestionId(null);
    setNewQ(EMPTY_QUESTION());
    setActiveTab('builder');
  };

  const handleAddOrUpdateQuestion = () => {
    const cleanQ = sanitizeMultiline(newQ.question, 1000);
    const opts = newQ.options.map((o) => sanitizeText(o, 240));
    if (!cleanQ) {
      showToast('Enter the question stem before adding.', 'error');
      return;
    }
    if (opts.some((o) => !o)) {
      showToast('All 4 options (A, B, C, D) are required.', 'error');
      return;
    }

    if (editingQuestionId) {
      setForm((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === editingQuestionId
            ? {
                ...q,
                question: cleanQ,
                codeSnippet: newQ.codeSnippet.trim(),
                options: opts,
                correctIndex: Number(newQ.correctIndex) || 0,
                topic: sanitizeText(newQ.topic, 80) || form.subject,
                explanation: sanitizeMultiline(newQ.explanation, 800) || 'Verified by faculty.',
                marks: Number(form.marksPerQuestion) || 1
              }
            : q
        )
      }));
      setEditingQuestionId(null);
      setNewQ(EMPTY_QUESTION());
      showToast('Question updated.');
      return;
    }

    const created = {
      id: `fq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      question: cleanQ,
      codeSnippet: newQ.codeSnippet.trim(),
      options: opts,
      correctIndex: Number(newQ.correctIndex) || 0,
      topic: sanitizeText(newQ.topic, 80) || form.subject,
      explanation: sanitizeMultiline(newQ.explanation, 800) || 'Verified by faculty.',
      marks: Number(form.marksPerQuestion) || 1
    };

    setForm((prev) => ({ ...prev, questions: [...prev.questions, created] }));
    setNewQ(EMPTY_QUESTION());
    showToast('Question added to assessment.');
  };

  const handleEditExistingQuestion = (q) => {
    setEditingQuestionId(q.id);
    setNewQ({
      question: q.question || '',
      codeSnippet: q.codeSnippet || '',
      options: Array.isArray(q.options) && q.options.length >= 4 ? [...q.options.slice(0, 4)] : ['', '', '', ''],
      correctIndex: Number(q.correctIndex) || 0,
      topic: q.topic || '',
      explanation: q.explanation || '',
      marks: Number(q.marks) || 1
    });
  };

  const handleBulkFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBulkText(String(reader.result || ''));
      showToast(`Loaded "${file.name}". Review and click Parse & Append Questions.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportFromBank = () => {
    const matches = ASSESSMENT_QUESTION_BANK.filter(
      (q) => q.subject === form.subject && q.difficulty === form.difficulty
    );
    const fallback = ASSESSMENT_QUESTION_BANK.filter((q) => q.subject === form.subject);
    const pool = matches.length >= 10 ? matches : fallback;

    const existingTexts = new Set(form.questions.map((q) => q.question.trim().toLowerCase()));
    const additions = pool
      .filter((q) => !existingTexts.has(q.question.trim().toLowerCase()))
      .slice(0, 10)
      .map((q) => ({
        ...q,
        id: `fq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        marks: Number(form.marksPerQuestion) || 1
      }));

    if (additions.length === 0) {
      showToast('Matching questions from bank are already included.', 'info');
      return;
    }
    setForm((prev) => ({ ...prev, questions: [...prev.questions, ...additions] }));
    showToast(`Imported ${additions.length} verified ${form.subject} questions.`);
  };

  const handleBulkImport = () => {
    const { questions: parsed, errors } = parseBulkQuestions(bulkText);
    if (errors.length > 0 && parsed.length === 0) {
      showToast(errors[0], 'error');
      return;
    }
    const stamped = parsed.map((q) => ({
      ...q,
      marks: Number(form.marksPerQuestion) || 1
    }));
    setForm((prev) => ({ ...prev, questions: [...prev.questions, ...stamped] }));
    setBulkText('');
    setBulkOpen(false);
    showToast(
      `Uploaded ${stamped.length} question(s)${errors.length ? ` (${errors.length} skipped)` : ''}.`
    );
  };

  const handleRemoveQuestion = (qId) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== qId)
    }));
  };

  const handleSaveAssessment = async (e) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(form.title, 140);
    if (!cleanTitle) {
      showToast('Provide an assessment title.', 'error');
      return;
    }
    if (form.questions.length === 0) {
      showToast('Add or upload at least one question before publishing.', 'error');
      return;
    }

    const marksPerQ = Number(form.marksPerQuestion) || 1;
    const normalizedQuestions = form.questions.map((q) => ({ ...q, marks: marksPerQ }));
    const totalMarks = normalizedQuestions.reduce((sum, q) => sum + (Number(q.marks) || marksPerQ), 0);

    const payload = {
      title: cleanTitle,
      subject: form.subject,
      difficulty: form.difficulty,
      type: form.type,
      department: form.department,
      semester: Number(form.semester) || 5,
      durationMinutes: Number(form.durationMinutes) || 20,
      marksPerQuestion: marksPerQ,
      negativeMarking: Number(form.negativeMarking) || 0,
      totalMarks,
      scheduledDate: form.scheduledDate,
      status: form.status,
      instructions: sanitizeMultiline(form.instructions, 800),
      questions: normalizedQuestions,
      createdBy: user?.id || 'fac-1',
      createdByName: user?.name || 'Faculty'
    };

    setSaving(true);
    try {
      if (form.id) {
        await updateCollectionItem('assessments', form.id, payload);
        showToast('Assessment updated and synchronized.');
      } else {
        await createCollectionItem('assessments', payload);
        showToast('New academic assessment published!');
      }
      setForm(EMPTY_FORM());
      setActiveTab('directory');
    } catch (err) {
      showToast(err?.message || 'Failed to save assessment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCycleStatus = async (asm) => {
    const nextStatus =
      asm.status === 'Active' ? 'Closed' : asm.status === 'Scheduled' ? 'Active' : 'Active';
    await updateCollectionItem('assessments', asm.id, { status: nextStatus });
    showToast(`Assessment status updated to ${nextStatus}.`);
  };

  const handleDeleteAssessment = async (asm) => {
    await deleteCollectionItem('assessments', asm.id);
    setDeleteTarget(null);
    showToast('Assessment removed.', 'info');
  };

  if (loading) return <LoadingState message="Loading Faculty Assessment Management..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-800/90 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-400">
            Faculty Examination Control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Academic Assessment Management
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Author assessments, upload question sets, schedule examination windows, and evaluate cohort performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM());
            setActiveTab('builder');
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Create New Assessment
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'directory', label: `Assessments & Schedule (${assessments.length})`, icon: Calendar },
          { key: 'builder', label: form.id ? 'Edit Assessment' : 'Create & Upload Questions', icon: ClipboardCheck },
          { key: 'analytics', label: `Student & Class Performance (${attempts.length})`, icon: BarChart3 }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-blue-500/60 bg-blue-600/20 text-blue-200'
                  : 'border-slate-800 bg-[#0b1220] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DIRECTORY & SCHEDULE */}
      {activeTab === 'directory' && (
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#111827] text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 pl-5 pr-4">Scheduled Date</th>
                  <th className="py-3.5 pr-4">Assessment Title</th>
                  <th className="py-3.5 pr-4">Subject & Level</th>
                  <th className="py-3.5 pr-4 text-right">Questions</th>
                  <th className="py-3.5 pr-4 text-right">Duration</th>
                  <th className="py-3.5 pr-4 text-right">Marks</th>
                  <th className="py-3.5 pr-4">Status</th>
                  <th className="py-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {assessments.map((asm) => {
                  const subCount = attempts.filter((a) => a.assessmentId === asm.id).length;
                  const statusStyle =
                    asm.status === 'Active'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : asm.status === 'Scheduled'
                      ? 'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      : 'border-slate-700 bg-slate-800/60 text-slate-400';

                  return (
                    <tr key={asm.id} className="hover:bg-[#111827]/60">
                      <td className="py-3.5 pl-5 pr-4 font-mono text-slate-300">
                        {formatDate(asm.scheduledDate)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">{asm.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {asm.department} • Sem {asm.semester} • {subCount} submission(s)
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-300">
                        <span className="block font-medium text-slate-200">{asm.subject}</span>
                        <span className="text-[11px] text-slate-400">{asm.difficulty}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-200">
                        {asm.questions?.length || 0}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-300">
                        {asm.durationMinutes} min
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-200">
                        {asm.totalMarks || asm.questions?.length || 0}
                      </td>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(asm)}
                          title="Click to toggle Active/Closed"
                          className={`rounded border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
                        >
                          {asm.status}
                        </button>
                      </td>
                      <td className="py-3.5 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAssessmentId(asm.id);
                              setActiveTab('analytics');
                            }}
                            className="rounded-md border border-slate-700 bg-[#111827] p-1.5 text-slate-300 hover:border-blue-500/40 hover:text-white"
                            title="Analyze Results"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(asm)}
                            className="rounded-md border border-slate-700 bg-[#111827] p-1.5 text-slate-300 hover:border-blue-500/40 hover:text-white"
                            title="Edit Assessment"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(asm)}
                            className="rounded-md border border-slate-700 bg-[#111827] p-1.5 text-rose-400 hover:border-rose-500/40"
                            title="Delete Assessment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CREATE / SCHEDULE / UPLOAD QUESTIONS */}
      {activeTab === 'builder' && (
        <form onSubmit={handleSaveAssessment} className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 space-y-5">
            <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                1. Assessment Configuration & Scheduling
              </h2>
              <span className="font-mono text-xs text-blue-300">
                Total Marks: {form.questions.length * (Number(form.marksPerQuestion) || 1)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Assessment Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Daily Academic Assessment — Neural Networks & Backprop"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Subject
                </label>
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                >
                  {ASSESSMENT_SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Difficulty Tier
                </label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Scheduled Date
                </label>
                <input
                  type="date"
                  value={form.scheduledDate}
                  onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Marks Per Question
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={form.marksPerQuestion}
                  onChange={(e) => setForm({ ...form, marksPerQuestion: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Negative Marking
                </label>
                <select
                  value={form.negativeMarking}
                  onChange={(e) => setForm({ ...form, negativeMarking: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-mono text-white"
                >
                  <option value={0}>0 (None)</option>
                  <option value={0.25}>-0.25 per wrong</option>
                  <option value={0.33}>-0.33 per wrong</option>
                  <option value={0.5}>-0.50 per wrong</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                >
                  <option value="Active">Active (Live Today)</option>
                  <option value="Scheduled">Scheduled (Upcoming)</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Target Department
                </label>
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                >
                  <option value="All">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.code}>{d.code} — {d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Semester
                </label>
                <select
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Examination Instructions
                </label>
                <input
                  type="text"
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Question Authoring & Bulk Upload */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  2. Question Bank & Upload ({form.questions.length} Question{form.questions.length !== 1 ? 's' : ''})
                </h2>
                <p className="text-xs text-slate-400">
                  Recommended 10–15 questions per daily academic assessment.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleImportFromBank}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                >
                  <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                  Import 10 {form.subject} Questions
                </button>
                <button
                  type="button"
                  onClick={() => setBulkOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Bulk Upload Questions
                </button>
              </div>
            </div>

            {/* Single Question Editor */}
            <div className="rounded-lg border border-slate-800 bg-[#111827]/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-200">
                  {editingQuestionId ? 'Edit Selected Question' : 'Add Individual MCQ'}
                </p>
                {editingQuestionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQuestionId(null);
                      setNewQ(EMPTY_QUESTION());
                    }}
                    className="text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-2">
                  <textarea
                    rows={2}
                    placeholder="Enter question statement..."
                    value={newQ.question}
                    onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Optional code snippet (for C / Python / ML problems)..."
                    value={newQ.codeSnippet}
                    onChange={(e) => setNewQ({ ...newQ, codeSnippet: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 font-mono text-xs text-slate-200"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Topic tag (e.g., Eigenvalues)"
                    value={newQ.topic}
                    onChange={(e) => setNewQ({ ...newQ, topic: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-white mb-2"
                  />
                  <select
                    value={newQ.correctIndex}
                    onChange={(e) => setNewQ({ ...newQ, correctIndex: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-white"
                  >
                    <option value={0}>Correct Option: A</option>
                    <option value={1}>Correct Option: B</option>
                    <option value={2}>Correct Option: C</option>
                    <option value={3}>Correct Option: D</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {['A', 'B', 'C', 'D'].map((letter, idx) => (
                  <input
                    key={letter}
                    type="text"
                    placeholder={`Option ${letter}`}
                    value={newQ.options[idx]}
                    onChange={(e) => {
                      const nextOpts = [...newQ.options];
                      nextOpts[idx] = e.target.value;
                      setNewQ({ ...newQ, options: nextOpts });
                    }}
                    className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-white"
                  />
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Optional academic explanation for post-exam solution review"
                  value={newQ.explanation}
                  onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-white"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddOrUpdateQuestion}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-2 text-xs font-semibold text-blue-300 hover:border-blue-500/40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {editingQuestionId ? 'Update Question' : 'Append Question'}
                  </button>
                </div>
              </div>
            </div>

            {/* Added Questions Preview */}
            {form.questions.length > 0 && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {form.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-800 bg-[#111827] px-4 py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white">
                        <span className="font-mono text-blue-300 mr-2">Q.{idx + 1}</span>
                        {q.question}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Key: Option {['A', 'B', 'C', 'D'][q.correctIndex]} ({q.options?.[q.correctIndex]}) • Topic: {q.topic || form.subject}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditExistingQuestion(q)}
                        className="text-slate-400 hover:text-blue-300 p-1"
                        title="Edit question"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(q.id)}
                        className="text-rose-400 hover:text-rose-300 p-1"
                        title="Remove question"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-slate-800/80 pt-4">
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {saving ? 'Saving...' : form.id ? 'Update Assessment' : 'Publish Assessment'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: CLASS & STUDENT PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Filter Controls */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Filter by Assessment
              </label>
              <select
                value={selectedAssessmentId}
                onChange={(e) => setSelectedAssessmentId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
              >
                <option value="All">All Assessments (Cohort Aggregate)</option>
                {assessments.map((asm) => (
                  <option key={asm.id} value={asm.id}>
                    {asm.title} ({asm.subject})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Filter by Department
              </label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.code}>{d.code} — {d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Class KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Submissions</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">{classStats.submissions}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Class Mean Score</p>
              <p className="mt-1 font-mono text-2xl font-bold text-blue-300">{classStats.meanScore}%</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Highest Score</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">{classStats.highest}%</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Pass Rate (&ge;40%)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">{classStats.passRate}%</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Avg Completion Time</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-200">
                {formatDurationLabel(classStats.avgDuration)}
              </p>
            </div>
          </div>

          {/* Class Subject Comparison + Question Item Analysis */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className={questionErrorAnalysis.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
              <SubjectAccuracyChartCard
                title="Cohort Accuracy by Subject"
                subtitle="Mean student accuracy across submitted evaluations"
                items={subjectClassPerformance}
                benchmark={65}
              />
            </div>

            {questionErrorAnalysis.length > 0 && (
              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">Item-Level Difficulty Analysis</h3>
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {questionErrorAnalysis.map((item) => (
                    <div key={item.index} className="rounded-lg border border-slate-800 bg-[#111827] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-200 truncate">
                          <span className="font-mono text-blue-300 mr-1.5">Q.{item.index}</span>
                          {item.topic}
                        </span>
                        <span
                          className={`font-mono font-semibold ${
                            item.correctRate < 60 ? 'text-amber-300' : 'text-emerald-400'
                          }`}
                        >
                          {item.correctRate}% Correct ({item.attempts} resp.)
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 truncate">{item.question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Class Score Distribution */}
          {filteredAttempts.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Cohort Score Band Distribution</h3>
                <span className="text-xs font-mono text-slate-400">{filteredAttempts.length} Evaluated</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {scoreDistribution.map((band) => {
                  const pct = filteredAttempts.length > 0 ? Math.round((band.count / filteredAttempts.length) * 100) : 0;
                  return (
                    <div key={band.label} className="rounded-lg border border-slate-800 bg-[#111827] p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{band.label}</span>
                        <span className="font-mono font-semibold text-white">{band.count} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${band.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Student Performance Table */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-400" />
                Individual Student Assessment Records
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400">{filteredAttempts.length} records</span>
                {filteredAttempts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => exportAttemptsToCsv(filteredAttempts)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                  >
                    <Download className="h-3.5 w-3.5 text-blue-400" />
                    Export CSV
                  </button>
                )}
              </div>
            </div>

            {filteredAttempts.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No student submissions match the current filter.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-4">Roll No</th>
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 pr-4">Assessment</th>
                      <th className="py-2.5 pr-4 text-right">Score</th>
                      <th className="py-2.5 pr-4 text-right">Accuracy</th>
                      <th className="py-2.5 pr-4 text-right">Submitted</th>
                      <th className="py-2.5 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredAttempts.map((att) => (
                      <tr key={att.id} className="hover:bg-[#111827]/60">
                        <td className="py-3 pr-4 font-mono text-slate-400">{att.rollNo || '—'}</td>
                        <td className="py-3 pr-4 font-medium text-white">{att.studentName}</td>
                        <td className="py-3 pr-4 text-slate-300">{att.department}</td>
                        <td className="py-3 pr-4 text-slate-300">{att.subject} • {att.difficulty}</td>
                        <td className="py-3 pr-4 text-right font-mono text-white">
                          {att.score}/{att.totalMarks} ({att.percentage}%)
                        </td>
                        <td className="py-3 pr-4 text-right font-mono text-blue-300">{att.accuracy}%</td>
                        <td className="py-3 pr-4 text-right font-mono text-slate-400">
                          {formatDateTime(att.submittedAt)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectAttempt(att)}
                            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#111827] px-2.5 py-1 text-xs text-slate-200 hover:border-blue-500/40"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Bulk Upload Assessment Questions"
        subtitle="Paste JSON array or pipe-delimited lines (Question | OptA | OptB | OptC | OptD | Answer | Explanation | Topic)"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">Upload .json / .csv / .txt file or paste below</span>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40">
                <FileUp className="h-3.5 w-3.5 text-blue-400" />
                Choose File
                <input
                  type="file"
                  accept=".json,.csv,.txt"
                  onChange={handleBulkFileUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setBulkText(
                    'What is the time complexity of binary search on a sorted array of size n? | O(1) | O(log n) | O(n) | O(n log n) | B | Binary search halves the search interval at each step. | Algorithms\nWhich SQL normal form eliminates transitive dependencies of non-prime attributes? | 1NF | 2NF | 3NF | Unnormalized | C | 3NF requires no transitive dependency of non-prime attributes on candidate keys. | DBMS'
                  )
                }
                className="text-blue-400 hover:text-blue-300 font-medium"
              >
                Load Sample Format
              </button>
            </div>
          </div>
          <textarea
            rows={8}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder="Paste questions here..."
            className="w-full rounded-lg border border-slate-700 bg-[#0b1220] p-3 font-mono text-xs text-slate-100"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBulkImport}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Parse & Append Questions
            </button>
          </div>
        </div>
      </Modal>

      {/* Inspect Student Submission Modal */}
      <Modal
        open={Boolean(inspectAttempt)}
        onClose={() => setInspectAttempt(null)}
        title="Student Assessment Breakdown"
        subtitle={inspectAttempt ? `${inspectAttempt.studentName} (${inspectAttempt.rollNo}) • ${inspectAttempt.assessmentTitle}` : ''}
        maxWidth="max-w-lg"
      >
        {inspectAttempt && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase text-slate-400">Score</p>
                <p className="mt-1 font-mono text-lg font-bold text-white">
                  {inspectAttempt.score}/{inspectAttempt.totalMarks}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase text-slate-400">Percentage</p>
                <p className="mt-1 font-mono text-lg font-bold text-blue-300">{inspectAttempt.percentage}%</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase text-slate-400">Accuracy</p>
                <p className="mt-1 font-mono text-lg font-bold text-emerald-400">{inspectAttempt.accuracy}%</p>
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3.5 space-y-1.5 text-slate-300">
              <p>Correct Answers: <strong className="font-mono text-emerald-400">{inspectAttempt.correctCount}</strong></p>
              <p>Incorrect Answers: <strong className="font-mono text-rose-400">{inspectAttempt.incorrectCount}</strong></p>
              <p>Unattempted: <strong className="font-mono text-slate-200">{inspectAttempt.unattemptedCount}</strong></p>
              <p>Time Spent: <strong className="font-mono text-slate-200">{formatDurationLabel(inspectAttempt.timeSpentSeconds)}</strong></p>
              <p>Submitted At: <strong className="font-mono text-slate-200">{formatDateTime(inspectAttempt.submittedAt)}</strong></p>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Assessment Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Scheduled Assessment?"
        subtitle={deleteTarget?.title}
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4 text-xs text-slate-300">
            <p>
              Are you sure you want to remove <strong className="text-white">{deleteTarget.title}</strong> ({deleteTarget.subject})? Historical student attempts will remain in records.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAssessment(deleteTarget)}
                className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
