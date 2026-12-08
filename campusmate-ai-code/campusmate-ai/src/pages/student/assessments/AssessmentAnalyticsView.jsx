import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Target, TrendingUp, CheckCircle2, ArrowRight, Bot } from 'lucide-react';
import { TrendLineChartCard, SubjectAccuracyChartCard } from '../../../components/common/SvgCharts';

export default function AssessmentAnalyticsView({ analytics, onStartSubjectPractice }) {
  const [trendPeriod, setTrendPeriod] = useState('weekly');

  const trendData = trendPeriod === 'weekly' ? analytics.weeklyTrend : analytics.monthlyTrend;

  const subjectChartItems = analytics.subjectPerformance.map((s) => ({
    label: s.subject,
    value: s.accuracy,
    meta: `${s.attempts} attempt${s.attempts > 1 ? 's' : ''}`
  }));

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Assessments Completed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{analytics.totalAttempts}</p>
          <p className="mt-1 text-xs text-slate-500">Evaluated submissions</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Overall Accuracy</p>
          <p className="mt-2 font-mono text-2xl font-bold text-blue-300">{analytics.overallAccuracy}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics.totalCorrect} correct of {analytics.totalCorrect + analytics.totalIncorrect} attempted
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Mean Assessment Score</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{analytics.avgPercentage}%</p>
          <p className="mt-1 text-xs text-slate-500">Across all subjects & levels</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Subjects Below 65%</p>
          <p
            className={`mt-2 font-mono text-2xl font-bold ${
              analytics.weakSubjects.length > 0 ? 'text-amber-300' : 'text-emerald-400'
            }`}
          >
            {analytics.weakSubjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Flagged for targeted revision</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <TrendLineChartCard
            title="Academic Performance Trend"
            subtitle={
              trendPeriod === 'weekly'
                ? `Last 7 days • ${analytics.weeklyCount || 0} assessment(s) • Mean ${analytics.weeklyAvgScore || 0}%`
                : `Last 30 days • ${analytics.monthlyCount || 0} assessment(s) • Mean ${analytics.monthlyAvgScore || 0}%`
            }
            data={trendData}
            headerRight={
              <div className="inline-flex rounded-lg border border-slate-800 bg-[#111827] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setTrendPeriod('weekly')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    trendPeriod === 'weekly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() => setTrendPeriod('monthly')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    trendPeriod === 'monthly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Monthly
                </button>
              </div>
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-slate-400">Weekly Avg (7d)</span>
              <span className="font-mono font-semibold text-blue-300">
                {analytics.weeklyCount ? `${analytics.weeklyAvgScore}% (${analytics.weeklyCount})` : 'No attempts'}
              </span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1220] px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-slate-400">Monthly Avg (30d)</span>
              <span className="font-mono font-semibold text-slate-200">
                {analytics.monthlyCount ? `${analytics.monthlyAvgScore}% (${analytics.monthlyCount})` : 'No attempts'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <SubjectAccuracyChartCard
            title="Subject-Wise Accuracy"
            subtitle="Comparative accuracy across evaluated engineering subjects"
            items={subjectChartItems}
            benchmark={65}
          />
        </div>
      </div>

      {/* Weak Subjects + Difficulty Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Weak Subject Diagnostic */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-400" />
                Weak Academic Subject Identification
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Subjects scoring below the 65% institutional proficiency benchmark
              </p>
            </div>
          </div>

          {analytics.weakSubjects.length === 0 ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center gap-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>
                All evaluated subjects meet or exceed the 65% proficiency benchmark. Continue scheduled assessments to maintain consistency.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.weakSubjects.map((sub) => (
                <div
                  key={sub.subject}
                  className="rounded-lg border border-amber-500/30 bg-[#111827] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                      <span className="text-sm font-semibold text-white">{sub.subject}</span>
                      <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                        {sub.accuracy}% Accuracy
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Mean Score: {sub.avgScore}% •{' '}
                      {sub.weakTopics.length > 0
                        ? `Focus Topics: ${sub.weakTopics.join(', ')}`
                        : 'Review core fundamentals and timed problem sets'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to="/student/ai-solver"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/40"
                    >
                      <Bot className="h-3.5 w-3.5 text-blue-400" />
                      Clarify Concepts
                    </Link>
                    {onStartSubjectPractice && (
                      <button
                        type="button"
                        onClick={() => onStartSubjectPractice(sub.subject)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                      >
                        Re-Assess
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Difficulty Performance Table */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0b1220] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-400" />
              Difficulty Tier Analysis
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Performance stratified by complexity level</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Tier</th>
                  <th className="py-2.5 pr-3 text-right">Attempts</th>
                  <th className="py-2.5 pr-3 text-right">Mean Score</th>
                  <th className="py-2.5 text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {analytics.difficultyBreakdown.map((tier) => (
                  <tr key={tier.difficulty}>
                    <td className="py-3 pr-3 font-medium text-slate-200">{tier.difficulty}</td>
                    <td className="py-3 pr-3 text-right font-mono text-slate-300">{tier.attempts}</td>
                    <td className="py-3 pr-3 text-right font-mono text-slate-200">
                      {tier.attempts > 0 ? `${tier.avgScore}%` : '—'}
                    </td>
                    <td className="py-3 text-right font-mono font-semibold text-blue-300">
                      {tier.attempts > 0 ? `${tier.accuracy}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Subject Detailed Ledger (All 7 Core Engineering Subjects) */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-100">Core Curriculum Subject Coverage &amp; Ledger</h3>
          <span className="text-[11px] font-mono text-slate-400">Benchmark: 65% Accuracy</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Subject</th>
                <th className="py-2.5 pr-4 text-right">Attempts</th>
                <th className="py-2.5 pr-4 text-right">Correct</th>
                <th className="py-2.5 pr-4 text-right">Incorrect</th>
                <th className="py-2.5 pr-4 text-right">Mean Score</th>
                <th className="py-2.5 pr-4 text-right">Accuracy</th>
                <th className="py-2.5 text-right">Standing / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(analytics.subjectCoverage || analytics.subjectPerformance).map((sub) => (
                <tr key={sub.subject} className="hover:bg-[#111827]/70">
                  <td className="py-3 pr-4 font-medium text-white">{sub.subject}</td>
                  <td className="py-3 pr-4 text-right font-mono text-slate-300">{sub.attempts}</td>
                  <td className="py-3 pr-4 text-right font-mono text-emerald-400">
                    {sub.attempts > 0 ? sub.correct : '—'}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-rose-400">
                    {sub.attempts > 0 ? sub.incorrect : '—'}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-slate-200">
                    {sub.attempts > 0 ? `${sub.avgScore}%` : '—'}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-semibold text-blue-300">
                    {sub.attempts > 0 ? `${sub.accuracy}%` : '—'}
                  </td>
                  <td className="py-3 text-right">
                    {sub.attempts === 0 ? (
                      onStartSubjectPractice ? (
                        <button
                          type="button"
                          onClick={() => onStartSubjectPractice(sub.subject)}
                          className="inline-flex rounded border border-slate-700 bg-[#111827] px-2.5 py-0.5 text-[11px] font-medium text-blue-300 hover:border-blue-500/40"
                        >
                          Take Baseline
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">Not Attempted</span>
                      )
                    ) : (
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${
                          sub.isWeak
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        {sub.isWeak ? 'Needs Focus' : 'Proficient'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
