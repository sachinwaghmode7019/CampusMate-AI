import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Send
} from 'lucide-react';
import { formatTimer } from '../../../utils/assessmentUtils';
import { Modal } from '../../../components/common/UIPrimitives';

export default function AssessmentExamInterface({ assessment, onSubmit, onExit }) {
  const questions = assessment?.questions || [];
  const totalSeconds = Math.max(60, (Number(assessment?.durationMinutes) || 15) * 60);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedIds, setMarkedIds] = useState([]);
  const [visitedIds, setVisitedIds] = useState(() => (questions[0] ? [questions[0].id] : []));
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submittedRef = useRef(false);
  const answersRef = useRef(answers);
  const markedRef = useRef(markedIds);
  const secondsLeftRef = useRef(secondsLeft);

  answersRef.current = answers;
  markedRef.current = markedIds;
  secondsLeftRef.current = secondsLeft;

  const finalizeSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    const spent = Math.max(1, totalSeconds - secondsLeftRef.current);
    await onSubmit({
      assessment,
      answers: answersRef.current,
      markedForReview: markedRef.current,
      timeSpentSeconds: spent
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          finalizeSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment?.id]);

  const currentQuestion = questions[currentIndex];

  const goToQuestion = (idx) => {
    if (idx < 0 || idx >= questions.length) return;
    setCurrentIndex(idx);
    const qId = questions[idx]?.id;
    if (qId && !visitedIds.includes(qId)) {
      setVisitedIds((prev) => [...prev, qId]);
    }
  };

  const selectOption = (optIdx) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
  };

  const clearSelection = () => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const toggleMarkForReview = () => {
    if (!currentQuestion) return;
    setMarkedIds((prev) =>
      prev.includes(currentQuestion.id)
        ? prev.filter((id) => id !== currentQuestion.id)
        : [...prev, currentQuestion.id]
    );
  };

  const markForReviewAndNext = () => {
    if (!currentQuestion) return;
    setMarkedIds((prev) => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (confirmOpen || exitConfirmOpen || submitting) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToQuestion(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToQuestion(currentIndex - 1);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (currentQuestion?.options?.[idx] !== undefined) selectOption(idx);
      } else if (['a', 'b', 'c', 'd'].includes(e.key.toLowerCase())) {
        const idx = { a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
        if (currentQuestion?.options?.[idx] !== undefined) selectOption(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, confirmOpen, exitConfirmOpen, submitting, currentQuestion?.id]);

  const stats = useMemo(() => {
    const answeredCount = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null).length;
    const markedCount = markedIds.length;
    const unansweredCount = questions.length - answeredCount;
    const visitedUnansweredCount = questions.filter(
      (q) =>
        visitedIds.includes(q.id) &&
        (answers[q.id] === undefined || answers[q.id] === null) &&
        !markedIds.includes(q.id)
    ).length;
    const notVisitedCount = questions.filter((q) => !visitedIds.includes(q.id)).length;
    return { answeredCount, markedCount, unansweredCount, visitedUnansweredCount, notVisitedCount };
  }, [questions, answers, markedIds, visitedIds]);

  const progressPct = questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;
  const isTimeLow = secondsLeft <= 180;

  if (!currentQuestion) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-8 text-center">
        <p className="text-sm text-slate-300">This assessment currently has no questions configured.</p>
        <button type="button" onClick={onExit} className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800">
          Return to Assessments
        </button>
      </div>
    );
  }

  const isMarked = markedIds.includes(currentQuestion.id);
  const selectedOpt = answers[currentQuestion.id];

  return (
    <div className="space-y-5">
      {/* Examination Top Bar */}
      <header className="rounded-xl border border-slate-800 bg-[#0b1220] px-5 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <span className="inline-flex items-center gap-1 text-blue-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Examination Mode
              </span>
              <span>•</span>
              <span>{assessment.subject}</span>
              <span>•</span>
              <span>{assessment.difficulty}</span>
            </div>
            <h1 className="mt-1 truncate text-lg font-semibold text-slate-100">{assessment.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Progress Pill */}
            <div className="rounded-lg border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs">
              <span className="text-slate-400">Progress: </span>
              <span className="font-mono font-semibold text-slate-100">
                {stats.answeredCount}/{questions.length} Answered
              </span>
            </div>

            {/* Examination Timer */}
            <div
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-semibold tabular-nums ${
                isTimeLow
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-blue-500/30 bg-[#111827] text-blue-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Assessment
            </button>
          </div>
        </div>

        {/* Question Progress Indicator Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>{progressPct}% Position</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Examination Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Question Card (One Question At A Time) */}
        <section className="lg:col-span-8 xl:col-span-9 rounded-xl border border-slate-800 bg-[#0b1220] p-6 flex flex-col justify-between min-h-[440px]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-[#111827] border border-slate-700/80 px-2.5 py-1 font-mono text-xs font-semibold text-blue-300">
                  Q.{String(currentIndex + 1).padStart(2, '0')}
                </span>
                {currentQuestion.topic && (
                  <span className="text-xs font-medium text-slate-400">{currentQuestion.topic}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isMarked && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                    <Flag className="h-3 w-3" />
                    Marked for Review
                  </span>
                )}
                <span className="rounded-md border border-slate-800 bg-[#111827] px-2.5 py-0.5 font-mono text-xs text-slate-300">
                  {currentQuestion.marks || assessment.marksPerQuestion || 1} Mark
                  {(currentQuestion.marks || assessment.marksPerQuestion || 1) > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <p className="text-base font-medium leading-relaxed text-slate-100">
              {currentQuestion.question}
            </p>

            {currentQuestion.codeSnippet && (
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#060a14] p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}

            {/* Answer Options */}
            <div className="space-y-2.5 pt-1">
              {(currentQuestion.options || []).map((optionText, optIdx) => {
                const letter = ['A', 'B', 'C', 'D'][optIdx];
                const isSelected = selectedOpt === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => selectOption(optIdx)}
                    className={`w-full text-left rounded-lg border px-4 py-3.5 transition-colors flex items-start gap-3.5 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500/10 text-white'
                        : 'border-slate-800 bg-[#111827]/70 text-slate-300 hover:border-slate-700 hover:bg-[#111827]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                        isSelected
                          ? 'border-blue-400 bg-blue-600 text-white'
                          : 'border-slate-700 bg-[#0b1220] text-slate-400'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm leading-relaxed">{optionText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleMarkForReview}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  isMarked
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700/80 bg-[#111827] text-slate-300 hover:border-slate-600'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isMarked ? 'Unmark Review' : 'Mark for Review'}
              </button>
              {currentIndex < questions.length - 1 && (
                <button
                  type="button"
                  onClick={markForReviewAndNext}
                  className="rounded-lg border border-amber-500/30 bg-[#111827] px-3 py-2 text-xs font-medium text-amber-200/90 hover:border-amber-500/60"
                >
                  Mark &amp; Next
                </button>
              )}
              {selectedOpt !== undefined && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-400 hover:text-slate-200 hover:border-slate-700"
                >
                  Clear Answer
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(currentIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Save & Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Review & Submit
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Question Navigation Panel */}
        <aside className="lg:col-span-4 xl:col-span-3 rounded-xl border border-slate-800 bg-[#0b1220] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Question Navigation Panel
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">Select any item to jump directly</p>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[item.id] !== undefined && answers[item.id] !== null;
                const isFlagged = markedIds.includes(item.id);
                const isVisited = visitedIds.includes(item.id);

                let btnStyle = 'border-slate-800/90 bg-[#080d17] text-slate-500 hover:border-slate-700';
                if (isAnswered && isFlagged) {
                  btnStyle = 'border-amber-500/70 bg-blue-600/25 text-amber-200';
                } else if (isFlagged) {
                  btnStyle = 'border-amber-500/60 bg-amber-500/15 text-amber-200';
                } else if (isAnswered) {
                  btnStyle = 'border-blue-500/60 bg-blue-600/20 text-blue-200';
                } else if (isVisited) {
                  btnStyle = 'border-slate-600/80 bg-[#111827] text-slate-300 hover:border-slate-500';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`relative h-9 rounded-lg border font-mono text-xs font-semibold transition-all ${btnStyle} ${
                      isCurrent ? 'ring-2 ring-blue-400 ring-offset-1 ring-offset-[#0b1220]' : ''
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Summary */}
            <div className="space-y-2 border-t border-slate-800/80 pt-4 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-blue-500/70 border border-blue-400" />
                  Answered
                </span>
                <span className="font-mono font-semibold">{stats.answeredCount}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/40 border border-amber-400" />
                  Marked for Review
                </span>
                <span className="font-mono font-semibold">{stats.markedCount}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#111827] border border-slate-500" />
                  Visited (Unanswered)
                </span>
                <span className="font-mono font-semibold">{stats.visitedUnansweredCount}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#080d17] border border-slate-800" />
                  Not Visited
                </span>
                <span className="font-mono font-semibold">{stats.notVisitedCount}</span>
              </div>
            </div>
            <p className="text-[10px] font-mono text-slate-500 border-t border-slate-800/70 pt-3">
              Shortcuts: A–D / 1–4 select • Left/Right arrows navigate
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExitConfirmOpen(true)}
            className="w-full rounded-lg border border-slate-800 bg-[#111827] py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:border-slate-700"
          >
            Cancel & Exit Assessment
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Assessment Submission"
        subtitle={assessment.title}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Answered</p>
              <p className="mt-1 font-mono text-xl font-bold text-blue-300">{stats.answeredCount}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Unanswered</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-200">{stats.unansweredCount}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Flagged</p>
              <p className="mt-1 font-mono text-xl font-bold text-amber-300">{stats.markedCount}</p>
            </div>
          </div>

          {(stats.unansweredCount > 0 || stats.markedCount > 0) && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
              <p>
                You have {stats.unansweredCount} unanswered and {stats.markedCount} marked-for-review item(s). Once submitted, responses are automatically evaluated and locked.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Return to Exam
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={finalizeSubmit}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {submitting ? 'Evaluating...' : 'Confirm & Submit'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Exit Confirmation Modal */}
      <Modal
        open={exitConfirmOpen}
        onClose={() => setExitConfirmOpen(false)}
        title="Exit Examination Session?"
        subtitle="Unsaved progress for this active examination will be discarded."
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs text-slate-300">
          <p>
            You have answered <span className="font-mono font-semibold text-white">{stats.answeredCount}</span> of{' '}
            <span className="font-mono font-semibold text-white">{questions.length}</span> questions with{' '}
            <span className="font-mono font-semibold text-blue-300">{formatTimer(secondsLeft)}</span> remaining.
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setExitConfirmOpen(false)}
              className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Continue Exam
            </button>
            <button
              type="button"
              onClick={() => {
                setExitConfirmOpen(false);
                onExit();
              }}
              className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              Discard &amp; Exit
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
