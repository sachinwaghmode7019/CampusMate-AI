import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Clock,
  Calendar,
  Play,
  SlidersHorizontal,
  BarChart3,
  Award,
  History,
  CheckCircle2,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem } from '../../services/storageService';
import { ASSESSMENT_QUESTION_BANK } from '../../data/assessmentData';
import {
  ASSESSMENT_SUBJECTS,
  DIFFICULTY_LEVELS,
  DURATION_PRESETS,
  QUESTION_COUNT_OPTIONS,
  buildSubjectAssessment,
  computeStudentAssessmentAnalytics,
  evaluateAssessmentAttempt,
  formatDurationLabel,
  getLocalDateKey,
  resolveAttemptAssessment
} from '../../utils/assessmentUtils';
import { formatDate, formatDateTime } from '../../utils/validators';
import { LoadingState, Modal } from '../../components/common/UIPrimitives';
import AssessmentExamInterface from './assessments/AssessmentExamInterface';
import AssessmentResultView from './assessments/AssessmentResultView';
import AssessmentAnalyticsView from './assessments/AssessmentAnalyticsView';
import AcademicLeaderboardView from './assessments/AcademicLeaderboardView';

export default function DailyAssessment() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, loading } = useCampusData(['assessments', 'assessmentAttempts', 'users']);

  const [activeTab, setActiveTab] = useState('assessments');
  const [activeExam, setActiveExam] = useState(null);
  const [briefingAssessment, setBriefingAssessment] = useState(null);
  const [reviewAttempt, setReviewAttempt] = useState(null);

  // Subject filter for Today's assessments
  const [todaySubjectFilter, setTodaySubjectFilter] = useState('All');

  // Subject-wise custom daily assessment configurator state
  const [customSubject, setCustomSubject] = useState('Machine Learning');
  const [customDifficulty, setCustomDifficulty] = useState('Intermediate');
  const [customQuestionCount, setCustomQuestionCount] = useState(12);
  const [customDuration, setCustomDuration] = useState(20);

  // History filters
  const [historySubject, setHistorySubject] = useState('All');
  const [historyDifficulty, setHistoryDifficulty] = useState('All');

  const assessments = data.assessments || [];
  const allAttempts = data.assessmentAttempts || [];
  const users = data.users || [];

  const myAttempts = useMemo(
    () =>
      allAttempts
        .filter((a) => a.studentId === user?.id)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    [allAttempts, user?.id]
  );

  const attemptByAssessmentId = useMemo(() => {
    const map = {};
    myAttempts.forEach((a) => {
      if (!map[a.assessmentId]) map[a.assessmentId] = a;
    });
    return map;
  }, [myAttempts]);

  const analytics = useMemo(
    () => computeStudentAssessmentAnalytics(myAttempts, assessments),
    [myAttempts, assessments]
  );

  // Handle navigation intent from Student Dashboard Overview (consume once and clear state)
  useEffect(() => {
    const state = location.state;
    if (!state || loading) return;
    if (state.tab) {
      setActiveTab(state.tab);
    }
    if (state.startAssessmentId) {
      const target = assessments.find((a) => a.id === state.startAssessmentId);
      if (target) setBriefingAssessment(target);
    }
    if (state.reviewAttemptId) {
      const targetAttempt = myAttempts.find((a) => a.id === state.reviewAttemptId);
      if (targetAttempt) setReviewAttempt(targetAttempt);
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, loading, assessments, myAttempts, navigate]);

  const todayKey = getLocalDateKey(new Date());

  const todaysAssessments = useMemo(
    () =>
      assessments.filter(
        (a) =>
          a.scheduledDate === todayKey &&
          a.status !== 'Closed' &&
          (todaySubjectFilter === 'All' || a.subject === todaySubjectFilter)
      ),
    [assessments, todayKey, todaySubjectFilter]
  );

  const allTodayCount = useMemo(
    () => assessments.filter((a) => a.scheduledDate === todayKey && a.status !== 'Closed').length,
    [assessments, todayKey]
  );

  const upcomingAssessments = useMemo(
    () =>
      assessments
        .filter((a) => a.scheduledDate > todayKey || a.status === 'Scheduled')
        .sort((a, b) => String(a.scheduledDate).localeCompare(String(b.scheduledDate))),
    [assessments, todayKey]
  );

  const handleLaunchCustomAssessment = () => {
    const generated = buildSubjectAssessment({
      subject: customSubject,
      difficulty: customDifficulty,
      questionCount: customQuestionCount,
      durationMinutes: customDuration,
      questionBank: ASSESSMENT_QUESTION_BANK,
      existingAssessments: assessments
    });
    if (!generated.questions.length) {
      showToast(`No questions available for ${customSubject} yet.`, 'error');
      return;
    }
    setBriefingAssessment(generated);
  };

  const handleStartFromSubjectCard = (subjectName) => {
    setCustomSubject(subjectName);
    const generated = buildSubjectAssessment({
      subject: subjectName,
      difficulty: customDifficulty,
      questionCount: customQuestionCount,
      durationMinutes: customDuration,
      questionBank: ASSESSMENT_QUESTION_BANK,
      existingAssessments: assessments
    });
    setBriefingAssessment(generated);
  };

  const handleSubmitExam = async ({ assessment, answers, markedForReview, timeSpentSeconds }) => {
    try {
      const evaluated = evaluateAssessmentAttempt({
        assessment,
        answers,
        markedForReview,
        timeSpentSeconds,
        student: user
      });
      const saved = await createCollectionItem('assessmentAttempts', evaluated);
      setActiveExam(null);
      setReviewAttempt({ ...saved, _embeddedAssessment: assessment });
      showToast(`Assessment evaluated: ${saved.score}/${saved.totalMarks} (${saved.percentage}%)`);
    } catch (err) {
      showToast(err?.message || 'Could not save assessment result.', 'error');
    }
  };

  const filteredHistory = useMemo(() => {
    return myAttempts.filter((a) => {
      if (historySubject !== 'All' && a.subject !== historySubject) return false;
      if (historyDifficulty !== 'All' && a.difficulty !== historyDifficulty) return false;
      return true;
    });
  }, [myAttempts, historySubject, historyDifficulty]);

  if (loading) return <LoadingState message="Loading Daily Academic Assessment portal..." />;

  // Active Examination Mode
  if (activeExam) {
    return (
      <AssessmentExamInterface
        assessment={activeExam}
        onSubmit={handleSubmitExam}
        onExit={() => setActiveExam(null)}
      />
    );
  }

  // Active Result / Solution Review Mode
  if (reviewAttempt) {
    const matchedAssessment = resolveAttemptAssessment(
      reviewAttempt,
      assessments,
      ASSESSMENT_QUESTION_BANK
    );

    return (
      <AssessmentResultView
        attempt={reviewAttempt}
        assessment={matchedAssessment}
        onBack={() => setReviewAttempt(null)}
        onOpenAnalytics={() => {
          setReviewAttempt(null);
          setActiveTab('analytics');
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-800/90 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-400">
            University Examination & Evaluation Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Daily Academic Assessment
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Structured subject-wise engineering assessments, automated evaluation, performance diagnostics, and academic rankings.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0b1220] px-3.5 py-2">
            <span className="text-slate-400">Overall Accuracy: </span>
            <span className="font-mono font-semibold text-blue-300">{analytics.overallAccuracy}%</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0b1220] px-3.5 py-2">
            <span className="text-slate-400">Completed: </span>
            <span className="font-mono font-semibold text-white">{analytics.totalAttempts}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'assessments', label: 'Daily Assessments', icon: ClipboardCheck },
          { key: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
          { key: 'ranking', label: 'Academic Ranking', icon: Award },
          { key: 'history', label: 'Assessment History', icon: History }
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

      {/* TAB 1: DAILY ASSESSMENTS */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          {/* Today's Assigned Assessments */}
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                  Today&apos;s Daily Assessments ({formatDate(todayKey)})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Daily 10–15 question engineering assessment sets across core subjects
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {allTodayCount} Active Session{allTodayCount !== 1 ? 's' : ''} Today
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', ...ASSESSMENT_SUBJECTS].map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setTodaySubjectFilter(sub)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    todaySubjectFilter === sub
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-800 bg-[#0b1220] text-slate-300 hover:border-blue-500/40'
                  }`}
                >
                  {sub === 'All' ? `All Subjects (${allTodayCount})` : sub}
                </button>
              ))}
            </div>

            {todaysAssessments.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 text-xs text-slate-400">
                No faculty-scheduled assessment for today. Use the Subject-Wise Assessment Configurator below to initiate a daily evaluation.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {todaysAssessments.map((asm) => {
                  const completed = attemptByAssessmentId[asm.id];
                  return (
                    <div
                      key={asm.id}
                      className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 flex flex-col justify-between gap-4 hover:border-blue-500/40 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
                            {asm.subject}
                          </span>
                          <span className="rounded border border-slate-700 bg-[#111827] px-2.5 py-0.5 text-[11px] font-mono text-slate-300">
                            {asm.difficulty}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-white">{asm.title}</h3>
                        <p className="text-xs text-slate-400 line-clamp-2">{asm.instructions}</p>

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300 font-mono">
                          <span className="inline-flex items-center gap-1.5">
                            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />
                            {asm.questions?.length || 0} Questions
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {asm.durationMinutes} Mins
                          </span>
                          <span>Max Marks: {asm.totalMarks || asm.questions?.length || 0}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                        <span className="text-[11px] text-slate-500">Faculty: {asm.createdByName || 'Department Faculty'}</span>
                        {completed ? (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {completed.score}/{completed.totalMarks} ({completed.percentage}%)
                            </span>
                            <button
                              type="button"
                              onClick={() => setReviewAttempt(completed)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Review
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setBriefingAssessment(asm)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Begin Assessment
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Configurable Subject-Wise Daily Academic Assessment */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 space-y-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-blue-400" />
                  Subject-Wise Daily Assessment Configurator
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure 10–15 engineering MCQs, difficulty tier, and examination duration across core technical disciplines.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLaunchCustomAssessment}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                Start Configured Assessment
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Academic Subject
                </label>
                <select
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {ASSESSMENT_SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Difficulty Level
                </label>
                <select
                  value={customDifficulty}
                  onChange={(e) => setCustomDifficulty(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Question Count (10–15)
                </label>
                <select
                  value={customQuestionCount}
                  onChange={(e) => setCustomQuestionCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-2 text-xs font-mono text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {QUESTION_COUNT_OPTIONS.map((cnt) => (
                    <option key={cnt} value={cnt}>
                      {cnt} Questions
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Examination Duration
                </label>
                <select
                  value={customDuration}
                  onChange={(e) => setCustomDuration(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-2 text-xs font-mono text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {DURATION_PRESETS.map((mins) => (
                    <option key={mins} value={mins}>
                      {mins} Minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Subject Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1">
              {ASSESSMENT_SUBJECTS.map((sub) => {
                const subPerf = analytics.subjectPerformance.find((p) => p.subject === sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleStartFromSubjectCard(sub)}
                    className="text-left rounded-lg border border-slate-800 bg-[#111827]/70 p-3.5 hover:border-blue-500/40 hover:bg-[#111827] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">{sub}</span>
                      <span className="font-mono text-[11px] text-blue-300">
                        {subPerf ? `${subPerf.accuracy}%` : 'New'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {subPerf ? `${subPerf.attempts} evaluated attempt(s)` : 'Launch 10–15 MCQ assessment'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Scheduled Assessments */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-400" />
                Upcoming Scheduled Assessments
              </h2>
              <span className="text-xs font-mono text-slate-500">{upcomingAssessments.length} Upcoming</span>
            </div>

            {upcomingAssessments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No upcoming assessments scheduled at this time.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-4">Scheduled Date</th>
                      <th className="py-2.5 pr-4">Assessment Title</th>
                      <th className="py-2.5 pr-4">Subject</th>
                      <th className="py-2.5 pr-4">Difficulty</th>
                      <th className="py-2.5 pr-4 text-right">Duration</th>
                      <th className="py-2.5 text-right">Max Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {upcomingAssessments.map((asm) => (
                      <tr key={asm.id}>
                        <td className="py-3 pr-4 font-mono text-blue-300">{formatDate(asm.scheduledDate)}</td>
                        <td className="py-3 pr-4 font-medium text-white">{asm.title}</td>
                        <td className="py-3 pr-4 text-slate-300">{asm.subject}</td>
                        <td className="py-3 pr-4 text-slate-300">{asm.difficulty}</td>
                        <td className="py-3 pr-4 text-right font-mono text-slate-300">{asm.durationMinutes} min</td>
                        <td className="py-3 text-right font-mono text-slate-200">{asm.totalMarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <AssessmentAnalyticsView
          analytics={analytics}
          onStartSubjectPractice={(subject) => {
            setActiveTab('assessments');
            handleStartFromSubjectCard(subject);
          }}
        />
      )}

      {/* TAB 3: ACADEMIC RANKING */}
      {activeTab === 'ranking' && (
        <AcademicLeaderboardView
          attempts={allAttempts}
          users={users}
          currentUserId={user?.id}
        />
      )}

      {/* TAB 4: ASSESSMENT HISTORY */}
      {activeTab === 'history' && (
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Assessment History & Evaluations</h2>
              <p className="text-xs text-slate-400">Review completed attempts, scores, and detailed answer keys.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={historySubject}
                onChange={(e) => setHistorySubject(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="All">All Subjects</option>
                {ASSESSMENT_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={historyDifficulty}
                onChange={(e) => setHistoryDifficulty(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="All">All Levels</option>
                {DIFFICULTY_LEVELS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No assessment attempts match the selected filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Assessment</th>
                    <th className="py-3 pr-4">Subject</th>
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3 pr-4 text-right">Marks</th>
                    <th className="py-3 pr-4 text-right">Accuracy</th>
                    <th className="py-3 pr-4 text-right">Duration</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredHistory.map((att) => (
                    <tr key={att.id} className="hover:bg-[#111827]/70">
                      <td className="py-3 pr-4 font-mono text-slate-400">{formatDateTime(att.submittedAt)}</td>
                      <td className="py-3 pr-4 font-medium text-white">{att.assessmentTitle}</td>
                      <td className="py-3 pr-4 text-slate-300">{att.subject}</td>
                      <td className="py-3 pr-4 text-slate-300">{att.difficulty}</td>
                      <td className="py-3 pr-4 text-right font-mono text-white">
                        {att.score}/{att.totalMarks} ({att.percentage}%)
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-blue-300">{att.accuracy}%</td>
                      <td className="py-3 pr-4 text-right font-mono text-slate-400">
                        {formatDurationLabel(att.timeSpentSeconds)}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setReviewAttempt(att)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#111827] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Key
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pre-Examination Briefing Modal */}
      <Modal
        open={Boolean(briefingAssessment)}
        onClose={() => setBriefingAssessment(null)}
        title="Examination Instructions & Verification"
        subtitle={briefingAssessment?.title}
        maxWidth="max-w-lg"
      >
        {briefingAssessment && (
          <div className="space-y-4 text-xs text-slate-300">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Questions</p>
                <p className="mt-1 font-mono text-base font-bold text-white">
                  {briefingAssessment.questions?.length || 0}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Duration</p>
                <p className="mt-1 font-mono text-base font-bold text-blue-300">
                  {briefingAssessment.durationMinutes} Mins
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Total Marks</p>
                <p className="mt-1 font-mono text-base font-bold text-white">
                  {briefingAssessment.totalMarks || briefingAssessment.questions?.length || 0}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-4 space-y-2">
              <p className="font-semibold text-slate-200">Examination Guidelines</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400">
                <li>Questions are presented one at a time with a live navigation panel.</li>
                <li>You may flag any question for review and modify responses prior to submission.</li>
                <li>The examination auto-submits automatically when the countdown timer reaches 00:00.</li>
                <li>{briefingAssessment.instructions}</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setBriefingAssessment(null)}
                className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = briefingAssessment;
                  setBriefingAssessment(null);
                  setActiveExam(chosen);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Play className="h-3.5 w-3.5" />
                Start Examination Now
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
