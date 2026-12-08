import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Download,
  BarChart3,
  BookOpen
} from 'lucide-react';
import { formatDurationLabel, getAcademicStanding } from '../../../utils/assessmentUtils';
import { formatDateTime } from '../../../utils/validators';
import { downloadAsPdf } from '../../../utils/pdfGenerator';

export default function AssessmentResultView({
  attempt,
  assessment,
  onBack,
  onOpenAnalytics
}) {
  const [filter, setFilter] = useState('all');

  const questions = assessment?.questions || [];
  const answers = attempt?.answers || {};
  const markedSet = new Set(attempt?.markedForReview || []);
  const resultsById = useMemo(() => {
    const map = {};
    (attempt?.questionResults || []).forEach((r) => {
      map[r.questionId] = r;
    });
    return map;
  }, [attempt?.questionResults]);

  const evaluatedRows = useMemo(() => {
    return questions.map((q, idx) => {
      const selectedIndex =
        answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== ''
          ? Number(answers[q.id])
          : null;
      const correctIndex = Number(q.correctIndex);
      const status =
        selectedIndex === null
          ? 'unattempted'
          : selectedIndex === correctIndex
          ? 'correct'
          : 'incorrect';
      const resultRec = resultsById[q.id];
      const maxMarks = resultRec?.maxMarks ?? (Number(q.marks) || 1);
      const marksAwarded =
        resultRec?.marksAwarded ?? (status === 'correct' ? maxMarks : 0);
      return {
        index: idx + 1,
        question: q,
        selectedIndex,
        correctIndex,
        status,
        maxMarks,
        marksAwarded,
        isMarked: markedSet.has(q.id)
      };
    });
  }, [questions, answers, attempt?.markedForReview, resultsById]);

  const markedCount = evaluatedRows.filter((r) => r.isMarked).length;

  const filteredRows = evaluatedRows.filter((row) => {
    if (filter === 'all') return true;
    if (filter === 'marked') return row.isMarked;
    return row.status === filter;
  });

  const handleDownloadReport = () => {
    const lines = [
      `Assessment: ${attempt.assessmentTitle}`,
      `Subject: ${attempt.subject}    Difficulty: ${attempt.difficulty}`,
      `Student: ${attempt.studentName} (${attempt.rollNo || 'N/A'})    Department: ${attempt.department}`,
      `Submitted: ${formatDateTime(attempt.submittedAt)}    Duration Taken: ${formatDurationLabel(attempt.timeSpentSeconds)}`,
      '--------------------------------------------------------------------------------',
      `Score: ${attempt.score} / ${attempt.totalMarks} (${attempt.percentage}%)    Accuracy: ${attempt.accuracy}%`,
      `Correct: ${attempt.correctCount}    Incorrect: ${attempt.incorrectCount}    Unattempted: ${attempt.unattemptedCount}`,
      `Academic Standing: ${getAcademicStanding(attempt.percentage)}`,
      '--------------------------------------------------------------------------------',
      ...evaluatedRows.map((r) => {
        const sel = r.selectedIndex !== null ? ['A', 'B', 'C', 'D'][r.selectedIndex] : '-';
        const cor = ['A', 'B', 'C', 'D'][r.correctIndex];
        return `Q${r.index}. [${r.status.toUpperCase()}] Selected: ${sel} | Key: ${cor} | Marks: ${r.marksAwarded}/${r.maxMarks} | ${r.question.topic || attempt.subject}`;
      })
    ];
    downloadAsPdf({
      filename: `assessment-report-${attempt.subject.toLowerCase().replace(/\s+/g, '-')}.pdf`,
      title: 'DAILY ACADEMIC ASSESSMENT — EVALUATION REPORT',
      subtitle: 'CampusMate Institute of Technology — Assessment Cell',
      lines
    });
  };

  if (!attempt) return null;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Assessments
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenAnalytics && (
            <button
              type="button"
              onClick={onOpenAnalytics}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/40"
            >
              <BarChart3 className="h-3.5 w-3.5 text-blue-400" />
              View Performance Analytics
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            Download Official Report
          </button>
        </div>
      </div>

      {/* Summary Evaluation Card */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-800/80 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
              Automated Evaluation Summary
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">{attempt.assessmentTitle}</h2>
            <p className="mt-1 text-xs text-slate-400">
              {attempt.subject} • {attempt.difficulty} • Submitted {formatDateTime(attempt.submittedAt)} • Time Taken:{' '}
              <span className="font-mono text-slate-200">{formatDurationLabel(attempt.timeSpentSeconds)}</span>
            </p>
          </div>
          <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Academic Standing</p>
            <p className="text-sm font-semibold text-blue-300">{getAcademicStanding(attempt.percentage)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Total Marks</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">
              {attempt.score} <span className="text-sm font-normal text-slate-400">/ {attempt.totalMarks}</span>
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Percentage</p>
            <p className="mt-1 font-mono text-2xl font-bold text-blue-300">{attempt.percentage}%</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Accuracy</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-100">{attempt.accuracy}%</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Correct</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">{attempt.correctCount}</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Incorrect / Skipped</p>
            <p className="mt-1 font-mono text-2xl font-bold text-rose-400">
              {attempt.incorrectCount}
              <span className="text-sm font-normal text-slate-400"> / {attempt.unattemptedCount}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Solutions & Explanations */}
      {questions.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-400" />
              Question-by-Question Review & Explanations
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'all', label: `All (${evaluatedRows.length})` },
                { key: 'correct', label: `Correct (${attempt.correctCount})` },
                { key: 'incorrect', label: `Incorrect (${attempt.incorrectCount})` },
                { key: 'unattempted', label: `Skipped (${attempt.unattemptedCount})` },
                ...(markedCount > 0 ? [{ key: 'marked', label: `Flagged (${markedCount})` }] : [])
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === tab.key
                      ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                      : 'border-slate-800 bg-[#0b1220] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredRows.map((row) => {
              const { question, index, selectedIndex, correctIndex, status } = row;
              const StatusIcon =
                status === 'correct'
                  ? CheckCircle2
                  : status === 'incorrect'
                  ? XCircle
                  : MinusCircle;
              const statusBadge =
                status === 'correct'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : status === 'incorrect'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  : 'border-slate-700 bg-slate-800/50 text-slate-300';

              return (
                <div key={question.id} className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md border border-slate-700 bg-[#111827] px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
                        Q.{String(index).padStart(2, '0')}
                      </span>
                      <span className="text-xs text-slate-400">{question.topic || attempt.subject}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-slate-800 bg-[#111827] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                        {row.marksAwarded > 0 ? `+${row.marksAwarded}` : row.marksAwarded} / {row.maxMarks} Marks
                      </span>
                      <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium capitalize ${statusBadge}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {status}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-slate-100">{question.question}</p>

                  {question.codeSnippet && (
                    <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#060a14] p-3.5 font-mono text-xs text-slate-200">
                      <code>{question.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    {(question.options || []).map((opt, idx) => {
                      const isKey = idx === correctIndex;
                      const isChosen = idx === selectedIndex;
                      let optClass = 'border-slate-800 bg-[#111827]/60 text-slate-300';
                      if (isKey) {
                        optClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                      } else if (isChosen && !isKey) {
                        optClass = 'border-rose-500/50 bg-rose-500/10 text-rose-200';
                      }
                      return (
                        <div
                          key={idx}
                          className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-start justify-between gap-2 ${optClass}`}
                        >
                          <span>
                            <strong className="font-mono mr-2">{['A', 'B', 'C', 'D'][idx]}.</strong>
                            {opt}
                          </span>
                          {isKey && <span className="shrink-0 font-mono text-[10px] uppercase text-emerald-300">Correct Key</span>}
                          {isChosen && !isKey && <span className="shrink-0 font-mono text-[10px] uppercase text-rose-300">Your Answer</span>}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-lg border border-blue-500/20 bg-[#111827] px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                      Academic Explanation
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{question.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 text-center text-xs text-slate-400">
          Detailed question bank items for this archived assessment are unavailable.
        </div>
      )}
    </div>
  );
}
