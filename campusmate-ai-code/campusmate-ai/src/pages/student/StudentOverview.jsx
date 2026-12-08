import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Award,
  MessageSquare,
  BookOpen,
  AlertTriangle,
  Bot,
  ArrowRight,
  FileText,
  Briefcase,
  ClipboardCheck,
  Clock,
  Target,
  Calendar,
  History,
  Megaphone,
  Bell,
  FileCheck2,
  BookMarked
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { PageHeader, StatCard, LoadingState, StatusBadge } from '../../components/common/UIPrimitives';
import { BarChartCard, SubjectAccuracyChartCard } from '../../components/common/SvgCharts';
import { calculateAttendanceSummary, calculateCGPA, formatDate, formatDateTime } from '../../utils/validators';
import { computeStudentAssessmentAnalytics, formatDurationLabel, getLocalDateKey } from '../../utils/assessmentUtils';

export default function StudentOverview() {
  const { user } = useAuth();
  const { data, settings, loading } = useCampusData(
    [
      'attendance',
      'results',
      'messages',
      'materials',
      'questionPapers',
      'assessments',
      'assessmentAttempts',
      'timetable',
      'assignments',
      'assignmentSubmissions',
      'announcements',
      'notifications',
      'studyPlans'
    ],
    true
  );

  if (loading) return <LoadingState message="Loading your student overview..." />;

  const myAttendance = (data.attendance || []).filter((a) => a.studentId === user?.id);
  const attSummary = calculateAttendanceSummary(myAttendance, settings.requiredAttendancePct || 75);
  const myResults = (data.results || []).filter((r) => r.studentId === user?.id);
  const cgpa = calculateCGPA(myResults);
  const myMessages = (data.messages || []).filter((m) => m.studentId === user?.id);
  const pendingReplies = myMessages.filter((m) => m.status === 'Pending').length;

  const subjectChartData = attSummary.bySubject.map((s) => ({
    label: s.subject.split(' ').slice(0, 2).join(' '),
    value: s.percentage
  }));

  const recentRemarks = [...myAttendance]
    .filter((a) => a.remark)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  const todayKey = getLocalDateKey(new Date());
  const assessments = data.assessments || [];
  const myAttempts = (data.assessmentAttempts || [])
    .filter((a) => a.studentId === user?.id)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  const assessmentAnalytics = computeStudentAssessmentAnalytics(myAttempts, assessments);

  const todaysAssessmentsList = assessments.filter(
    (a) => a.scheduledDate === todayKey && a.status !== 'Closed'
  );
  const todaysAssessment =
    todaysAssessmentsList.find((a) => !myAttempts.some((att) => att.assessmentId === a.id)) ||
    todaysAssessmentsList[0] ||
    null;
  const todaysAttempt = todaysAssessment
    ? myAttempts.find((a) => a.assessmentId === todaysAssessment.id)
    : null;
  const upcomingAssessments = assessments
    .filter((a) => a.scheduledDate > todayKey || a.status === 'Scheduled')
    .sort((a, b) => String(a.scheduledDate).localeCompare(String(b.scheduledDate)))
    .slice(0, 3);
  const recentAssessmentResults = myAttempts.slice(0, 3);
  const subjectPerfItems = assessmentAnalytics.subjectPerformance.map((s) => ({
    label: s.subject,
    value: s.accuracy,
    meta: `${s.attempts} attempt${s.attempts > 1 ? 's' : ''}`
  }));

  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = weekdayNames[new Date().getDay()];
  const effectiveScheduleDay = currentDayName === 'Sunday' ? 'Monday' : currentDayName;
  const todaysLectures = (data.timetable || [])
    .filter(
      (t) =>
        t.dayOfWeek === effectiveScheduleDay &&
        (!user?.department || t.department === user.department || t.department === 'All') &&
        (!user?.semester || Number(t.semester) === Number(user.semester))
    )
    .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));

  const mySubmissions = (data.assignmentSubmissions || []).filter((s) => s.studentId === user?.id);
  const submittedIds = new Set(mySubmissions.map((s) => s.assignmentId));
  const pendingAssignments = (data.assignments || []).filter(
    (a) =>
      a.status !== 'Closed' &&
      !submittedIds.has(a.id) &&
      (!user?.department || a.department === user.department || a.department === 'All')
  );

  const recentAnnouncements = [...(data.announcements || [])]
    .filter((a) => a.targetRole === 'all' || a.targetRole === 'student')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const importantNotifications = [...(data.notifications || [])]
    .filter((n) => n.userId === 'all' || n.userId === 'student' || n.userId === user?.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const myStudyPlans = (data.studyPlans || []).filter((p) => p.studentId === user?.id);
  const completedPlans = myStudyPlans.filter((p) => p.completed).length;
  const weeklyAssessmentsCount = assessmentAnalytics.weeklyTrend.length;
  const weeklyLearningTarget = Math.max(1, myStudyPlans.length + (data.assignments || []).length);
  const weeklyLearningDone = completedPlans + mySubmissions.length;
  const weeklyProgressPct = Math.min(
    100,
    Math.round(((weeklyLearningDone + Math.min(3, weeklyAssessmentsCount)) / (weeklyLearningTarget + 3)) * 100)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}`}
        subtitle={`${user?.department || 'CSE'} • Semester ${user?.semester || 5} • Roll No: ${user?.rollNo || 'N/A'}`}
        actions={
          <Link to="/student/ai-solver" className="btn-primary">
            <Bot className="h-4 w-4" />
            Ask AI Doubt Solver
          </Link>
        }
      />

      {/* Attendance Warning Alert */}
      {attSummary.isBelowThreshold && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-100">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Attendance Warning: Your attendance is {attSummary.percentage}% (below the required{' '}
                {settings.requiredAttendancePct || 75}%).
              </p>
              <p className="text-xs text-rose-200/80 mt-0.5">
                Attend upcoming lectures and labs regularly to remain eligible for end-semester examinations.
              </p>
            </div>
          </div>
          <Link to="/student/attendance" className="btn-danger shrink-0 text-xs py-2">
            View Breakdown
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={`${attSummary.percentage}%`}
          subtitle={`${attSummary.present} of ${attSummary.total} sessions attended`}
          icon={CalendarCheck}
          accent={attSummary.isBelowThreshold ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Cumulative CGPA"
          value={cgpa ? cgpa.toFixed(2) : '—'}
          subtitle={`${myResults.length} semester result(s) published`}
          icon={Award}
          accent="purple"
        />
        <StatCard
          title="Teacher Doubts"
          value={myMessages.length}
          subtitle={`${pendingReplies} awaiting faculty reply`}
          icon={MessageSquare}
          accent="sky"
        />
        <StatCard
          title="Study Resources"
          value={(data.materials || []).length + (data.questionPapers || []).length}
          subtitle={`${(data.materials || []).length} Notes/E-Books • ${(data.questionPapers || []).length} PYQs`}
          icon={BookOpen}
          accent="amber"
        />
      </div>

      {/* Charts + Recent Remarks */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <BarChartCard
            title="Subject-Wise Attendance (%)"
            subtitle={`Minimum college requirement: ${settings.requiredAttendancePct || 75}%`}
            data={subjectChartData}
            valueSuffix="%"
          />
        </div>

        <div className="lg:col-span-2 glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Recent Faculty Remarks</h3>
            <Link to="/student/attendance" className="text-xs font-medium text-purple-400 hover:text-purple-300">
              See all
            </Link>
          </div>
          <div className="space-y-3 flex-1">
            {recentRemarks.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No attendance remarks recorded yet.</p>
            ) : (
              recentRemarks.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800/80 bg-navy-950/60 p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-slate-200 truncate">{item.subjectName}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-slate-400">{item.remark}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{formatDate(item.date)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Daily Academic Assessment Overview */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-400">
              Daily Academic Assessment
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-white">Assessment Overview & Readiness</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
              <span className="text-slate-400">Overall Accuracy: </span>
              <span className="font-mono font-semibold text-blue-300">{assessmentAnalytics.overallAccuracy}%</span>
            </div>
            <Link
              to="/student/assessments"
              state={{ tab: 'history' }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
            >
              Assessment History ({myAttempts.length})
            </Link>
            <Link
              to="/student/assessments"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Open Assessment Portal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Today's Assessment + Upcoming */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-blue-500/30 bg-[#111827] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Today&apos;s Assessment
                </span>
                {todaysAssessment && (
                  <span className="font-mono text-[11px] text-slate-400">
                    {todaysAssessment.difficulty}
                  </span>
                )}
              </div>

              {todaysAssessment ? (
                <>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{todaysAssessment.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {todaysAssessment.subject} • {todaysAssessment.questions?.length || 0} Questions •{' '}
                      {todaysAssessment.durationMinutes} Minutes
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    {todaysAttempt ? (
                      <>
                        <span className="font-mono text-xs text-emerald-400">
                          Scored {todaysAttempt.score}/{todaysAttempt.totalMarks} ({todaysAttempt.percentage}%)
                        </span>
                        <Link
                          to="/student/assessments"
                          state={{ reviewAttemptId: todaysAttempt.id }}
                          className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                        >
                          Review Key
                        </Link>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono">
                          <Clock className="h-3.5 w-3.5" />
                          {todaysAssessment.totalMarks} Marks • {todaysAssessmentsList.length} sets today
                        </span>
                        <Link
                          to="/student/assessments"
                          state={{ startAssessmentId: todaysAssessment.id }}
                          className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                        >
                          Begin Assessment
                        </Link>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-400">
                  No scheduled assessment today. Configure a subject-wise assessment inside the portal.
                </p>
              )}
            </div>

            {/* Upcoming Assessments */}
            <div className="rounded-xl border border-slate-800 bg-[#111827]/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-blue-400" />
                  Upcoming Assessments
                </span>
                <Link to="/student/assessments" className="text-[11px] text-blue-400 hover:text-blue-300">
                  Schedule
                </Link>
              </div>
              {upcomingAssessments.length === 0 ? (
                <p className="text-xs text-slate-500">No upcoming scheduled assessments.</p>
              ) : (
                <div className="space-y-2">
                  {upcomingAssessments.map((asm) => (
                    <div
                      key={asm.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0b1220] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-200">{asm.subject}</p>
                        <p className="text-[11px] text-slate-500">{asm.difficulty} • {asm.durationMinutes} min</p>
                      </div>
                      <span className="font-mono text-[11px] text-blue-300 shrink-0">
                        {formatDate(asm.scheduledDate)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Subject-Wise Performance */}
          <div className="lg:col-span-4">
            <SubjectAccuracyChartCard
              title="Subject-Wise Performance"
              subtitle="Accuracy across evaluated subjects"
              items={subjectPerfItems}
              benchmark={65}
            />
          </div>

          {/* Recent Results & History */}
          <div className="lg:col-span-3 rounded-xl border border-slate-800 bg-[#111827]/70 p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-blue-400" />
                  Recent Results
                </span>
                <Link
                  to="/student/assessments"
                  state={{ tab: 'analytics' }}
                  className="text-[11px] text-blue-400 hover:text-blue-300"
                >
                  Analytics
                </Link>
              </div>

              {recentAssessmentResults.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No assessments submitted yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentAssessmentResults.map((att) => (
                    <Link
                      key={att.id}
                      to="/student/assessments"
                      state={{ reviewAttemptId: att.id }}
                      className="block rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 hover:border-blue-500/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-white truncate">{att.subject}</span>
                        <span className="font-mono font-semibold text-blue-300">{att.percentage}%</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>{att.score}/{att.totalMarks} marks</span>
                        <span>Acc: {att.accuracy}%</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/student/assessments"
              state={{ tab: 'ranking' }}
              className="w-full rounded-lg border border-slate-800 bg-[#0b1220] py-2 text-center text-xs font-medium text-slate-300 hover:border-blue-500/40 hover:text-white"
            >
              View Academic Ranking
            </Link>
          </div>
        </div>

        {/* Assessment History Compact Ledger */}
        <div className="rounded-xl border border-slate-800 bg-[#111827]/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-blue-400" />
              Assessment History
            </span>
            <Link
              to="/student/assessments"
              state={{ tab: 'history' }}
              className="text-[11px] font-medium text-blue-400 hover:text-blue-300"
            >
              View Full History ({myAttempts.length})
            </Link>
          </div>
          {myAttempts.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No historical assessments recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-3">Submitted</th>
                    <th className="py-2 pr-3">Subject</th>
                    <th className="py-2 pr-3">Level</th>
                    <th className="py-2 pr-3 text-right">Marks</th>
                    <th className="py-2 pr-3 text-right">Accuracy</th>
                    <th className="py-2 pr-3 text-right">Time</th>
                    <th className="py-2 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {myAttempts.slice(0, 4).map((att) => (
                    <tr key={att.id} className="hover:bg-[#0b1220]/70">
                      <td className="py-2 pr-3 font-mono text-[11px] text-slate-400">{formatDateTime(att.submittedAt)}</td>
                      <td className="py-2 pr-3 font-medium text-slate-200">{att.subject}</td>
                      <td className="py-2 pr-3 text-slate-400">{att.difficulty}</td>
                      <td className="py-2 pr-3 text-right font-mono text-white">
                        {att.score}/{att.totalMarks} ({att.percentage}%)
                      </td>
                      <td className="py-2 pr-3 text-right font-mono text-blue-300">{att.accuracy}%</td>
                      <td className="py-2 pr-3 text-right font-mono text-slate-400">
                        {formatDurationLabel(att.timeSpentSeconds)}
                      </td>
                      <td className="py-2 text-right">
                        <Link
                          to="/student/assessments"
                          state={{ reviewAttemptId: att.id }}
                          className="text-[11px] font-medium text-blue-400 hover:text-blue-300"
                        >
                          View Key
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Today's Lecture Schedule, Pending Assignments, Weekly Learning Progress & Announcements */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-400" />
                Today&apos;s Lecture Schedule
              </h2>
              <p className="text-xs text-slate-400">
                {effectiveScheduleDay} • {user?.department || 'CSE'} Sem {user?.semester || 5}
              </p>
            </div>
            <Link to="/student/learning" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              Study Hub
            </Link>
          </div>
          {todaysLectures.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No lectures scheduled for {effectiveScheduleDay}.</p>
          ) : (
            <div className="space-y-2.5">
              {todaysLectures.map((lec) => (
                <div
                  key={lec.id}
                  className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      <span className="font-mono text-blue-300 mr-1.5">{lec.subjectCode}</span>
                      {lec.subjectName}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {lec.facultyName} • {lec.room} ({lec.type})
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-200 shrink-0">
                    {lec.startTime}–{lec.endTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-blue-400" />
                Pending Assignments ({pendingAssignments.length})
              </h2>
              <Link to="/student/assignments" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                Submit
              </Link>
            </div>
            {pendingAssignments.length === 0 ? (
              <p className="text-xs text-emerald-300 py-3">All assigned tasks submitted.</p>
            ) : (
              <div className="space-y-2.5">
                {pendingAssignments.slice(0, 3).map((asgn) => (
                  <Link
                    key={asgn.id}
                    to="/student/assignments"
                    className="block rounded-xl border border-slate-800 bg-navy-950/60 p-3 hover:border-blue-500/40 transition-colors"
                  >
                    <p className="text-xs font-semibold text-white truncate">{asgn.title}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{asgn.subject}</span>
                      <span className="font-mono text-amber-300">Due {formatDate(asgn.dueDate)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-blue-400" />
                Weekly Learning Progress
              </h2>
              <span className="font-mono text-sm font-bold text-blue-300">{weeklyProgressPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-500 transition-all" style={{ width: `${weeklyProgressPct}%` }} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] pt-1">
              <div className="rounded-lg border border-slate-800 bg-navy-950/60 p-2">
                <p className="font-mono font-bold text-white">{weeklyAssessmentsCount}</p>
                <p className="text-slate-400">7d Assessments</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-navy-950/60 p-2">
                <p className="font-mono font-bold text-white">{mySubmissions.length}</p>
                <p className="text-slate-400">Submitted Labs</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-navy-950/60 p-2">
                <p className="font-mono font-bold text-white">
                  {completedPlans}/{myStudyPlans.length}
                </p>
                <p className="text-slate-400">Study Goals</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-blue-400" />
              Announcements
            </h2>
            <Link to="/student/utilities" className="text-xs font-medium text-blue-400 hover:text-blue-300">
              All
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentAnnouncements.map((ann) => (
              <div key={ann.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                    {ann.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{formatDate(ann.createdAt)}</span>
                </div>
                <p className="text-xs font-semibold text-white line-clamp-2">{ann.title}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-3 space-y-2">
            <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-blue-400" />
              Important Notifications
            </p>
            {importantNotifications.slice(0, 2).map((n) => (
              <Link
                key={n.id}
                to={n.link || '/student/utilities'}
                className="block rounded-lg border border-slate-800 bg-navy-950/60 px-3 py-2 text-[11px] hover:border-blue-500/40"
              >
                <p className="font-medium text-white truncate">{n.title}</p>
                <p className="text-slate-400 truncate">{formatDateTime(n.createdAt)}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/student/materials" className="glass-card-hover p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-semibold text-white">Browse E-Notes</p>
              <p className="text-xs text-slate-400">PDF books & module notes</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
        <Link to="/student/papers" className="glass-card-hover p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-sky-400" />
            <div>
              <p className="text-sm font-semibold text-white">Practice PYQs</p>
              <p className="text-xs text-slate-400">Past exam question papers</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
        <Link to="/student/placements" className="glass-card-hover p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-white">Placement Insights</p>
              <p className="text-xs text-slate-400">Packages & prep guides</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
