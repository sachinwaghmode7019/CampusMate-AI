import { useMemo, useState } from 'react';
import { Award, Filter, Building2 } from 'lucide-react';
import {
  ASSESSMENT_SUBJECTS,
  computeAcademicLeaderboard,
  formatDurationLabel
} from '../../../utils/assessmentUtils';

export default function AcademicLeaderboardView({ attempts = [], users = [], currentUserId }) {
  const [period, setPeriod] = useState('daily');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const departments = useMemo(() => {
    const set = new Set(attempts.map((a) => a.department).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [attempts]);

  const { ranked, effectiveDateLabel } = useMemo(
    () =>
      computeAcademicLeaderboard({
        attempts,
        users,
        period,
        subjectFilter,
        departmentFilter
      }),
    [attempts, users, period, subjectFilter, departmentFilter]
  );

  const myEntry = ranked.find((r) => r.studentId === currentUserId);
  const cohortMean =
    ranked.length > 0
      ? Number((ranked.reduce((sum, r) => sum + r.meanScorePct, 0) / ranked.length).toFixed(1))
      : 0;

  return (
    <div className="space-y-5">
      {/* Controls & Summary */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-blue-400" />
            Institutional Academic Ranking
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluation Window: <span className="text-slate-200 font-medium">{effectiveDateLabel}</span> • Ranked by mean score, accuracy, and assessment volume
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-800 bg-[#111827] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPeriod('daily')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                period === 'daily' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Daily Ranking
            </button>
            <button
              type="button"
              onClick={() => setPeriod('weekly')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                period === 'weekly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Weekly Ranking
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111827] px-2.5 py-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none"
            >
              <option value="All" className="bg-[#0b1220]">All Subjects</option>
              {ASSESSMENT_SUBJECTS.map((sub) => (
                <option key={sub} value={sub} className="bg-[#0b1220]">
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111827] px-2.5 py-1.5">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept} className="bg-[#0b1220]">
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cohort Snapshot */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Your Standing</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-300">
            {myEntry ? `#${String(myEntry.rank).padStart(2, '0')}` : 'Unranked'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {myEntry ? `${myEntry.meanScorePct}% mean score` : 'Complete an assessment in this window to qualify'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Cohort Mean Score</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{cohortMean}%</p>
          <p className="mt-0.5 text-xs text-slate-500">{ranked.length} ranked candidate(s)</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Benchmark Score</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-100">
            {ranked[0] ? `${ranked[0].meanScorePct}%` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {ranked[0] ? `${ranked[0].studentName} (${ranked[0].department})` : 'No submissions'}
          </p>
        </div>
      </div>

      {/* Formal Academic Leaderboard Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1220] overflow-hidden">
        {ranked.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            No evaluated assessment attempts found for the selected period and subject.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#111827] text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 pl-5 pr-3">Rank</th>
                  <th className="py-3.5 pr-4">Roll No</th>
                  <th className="py-3.5 pr-4">Student Name</th>
                  <th className="py-3.5 pr-4">Department</th>
                  <th className="py-3.5 pr-4 text-right">Assessments</th>
                  <th className="py-3.5 pr-4 text-right">Total Marks</th>
                  <th className="py-3.5 pr-4 text-right">Accuracy</th>
                  <th className="py-3.5 pr-4 text-right">Avg Time</th>
                  <th className="py-3.5 pr-4 text-right">Mean Score</th>
                  <th className="py-3.5 pr-5 text-right">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ranked.map((row) => {
                  const isMe = row.studentId === currentUserId;
                  return (
                    <tr
                      key={row.studentId}
                      className={
                        isMe
                          ? 'bg-blue-500/10 border-l-2 border-l-blue-500'
                          : 'hover:bg-[#111827]/60'
                      }
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono font-bold text-slate-200">
                        #{String(row.rank).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-slate-400">{row.rollNo}</td>
                      <td className="py-3.5 pr-4 font-medium text-white">
                        {row.studentName}
                        {isMe && (
                          <span className="ml-2 rounded border border-blue-500/40 bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-mono text-blue-300">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-300">
                        {row.department} • Sem {row.semester}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-300">
                        {row.assessmentsCount}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-200">
                        {row.totalScore}/{row.totalMaxMarks}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-200">{row.accuracyPct}%</td>
                      <td className="py-3.5 pr-4 text-right font-mono text-slate-400">
                        {formatDurationLabel(row.avgTimeSeconds)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono font-semibold text-blue-300">
                        {row.meanScorePct}%
                      </td>
                      <td className="py-3.5 pr-5 text-right">
                        <span className="rounded border border-slate-700 bg-[#111827] px-2 py-0.5 text-[11px] text-slate-300">
                          {row.standing}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
