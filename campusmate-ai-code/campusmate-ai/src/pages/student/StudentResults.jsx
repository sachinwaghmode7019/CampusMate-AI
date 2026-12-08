import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, GraduationCap, AlertTriangle, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { calculateGrade, calculateSGPA, calculateCGPA } from '../../utils/validators';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { PageHeader, StatCard, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';
import { BarChartCard, SubjectAccuracyChartCard } from '../../components/common/SvgCharts';

export default function StudentResults() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['results']);

  const myResults = useMemo(() => {
    return (data.results || [])
      .filter((r) => r.studentId === user?.id)
      .sort((a, b) => Number(b.semester) - Number(a.semester));
  }, [data.results, user?.id]);

  const [selectedSem, setSelectedSem] = useState(null);

  const activeResult = useMemo(() => {
    if (!myResults.length) return null;
    if (selectedSem !== null) {
      return myResults.find((r) => Number(r.semester) === Number(selectedSem)) || myResults[0];
    }
    return myResults[0];
  }, [myResults, selectedSem]);

  const cgpa = useMemo(() => calculateCGPA(myResults), [myResults]);

  const handleDownloadMarksheet = (res) => {
    const sgpa = res.sgpa || calculateSGPA(res.subjects);
    const lines = [
      `Student Name: ${user?.name}    Roll No: ${user?.rollNo || res.rollNo || 'N/A'}`,
      `Department: ${user?.department || res.department}    Semester: ${res.semester} (${res.examSession || ''})`,
      `SGPA: ${sgpa.toFixed(2)}    Cumulative CGPA: ${cgpa.toFixed(2)}`,
      '--------------------------------------------------------------------------------',
      'CODE     SUBJECT                                 INT   EXT   TOTAL  MAX  GRADE',
      '--------------------------------------------------------------------------------',
      ...(res.subjects || []).map((sub) => {
        const total = (Number(sub.internal) || 0) + (Number(sub.external) || 0);
        const { grade } = calculateGrade(total, sub.maxMarks || 100);
        return `${String(sub.code).padEnd(8)} ${String(sub.name).slice(0, 38).padEnd(39)} ${String(sub.internal).padStart(3)}   ${String(sub.external).padStart(3)}   ${String(total).padStart(5)}  ${String(sub.maxMarks || 100).padStart(3)}    ${grade}`;
      })
    ];
    downloadAsPdf({
      filename: `marksheet-sem-${res.semester}-${user?.rollNo || 'student'}.pdf`,
      title: 'OFFICIAL DIGITAL SEMESTER MARKSHEET',
      subtitle: 'CampusMate Institute of Technology — Examination Cell',
      lines
    });
    showToast(`Downloaded Semester ${res.semester} Marksheet PDF`);
  };

  if (loading) return <LoadingState message="Loading semester results & marksheets..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Semester Marks & Results"
        subtitle="View official subject-wise grades, SGPA, CGPA, and previous semester marksheets."
        actions={
          activeResult && (
            <button
              type="button"
              onClick={() => handleDownloadMarksheet(activeResult)}
              className="btn-primary"
            >
              <Download className="h-4 w-4" />
              Download Marksheet PDF
            </button>
          )
        }
      />

      {myResults.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No semester results published yet"
          description="Your marks will appear here once faculty or examination admin publishes semester results."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Cumulative CGPA"
              value={cgpa.toFixed(2)}
              subtitle={`Across ${myResults.length} semester(s)`}
              icon={GraduationCap}
              accent="purple"
            />
            <StatCard
              title={`Semester ${activeResult.semester} SGPA`}
              value={(activeResult.sgpa || calculateSGPA(activeResult.subjects)).toFixed(2)}
              subtitle={activeResult.examSession || 'Published'}
              icon={Award}
              accent="emerald"
            />
            <StatCard
              title="Subjects Cleared"
              value={`${(activeResult.subjects || []).filter((s) => calculateGrade((Number(s.internal) || 0) + (Number(s.external) || 0), s.maxMarks).grade !== 'F').length} / ${(activeResult.subjects || []).length}`}
              subtitle="Selected semester status"
              accent="sky"
            />
          </div>

          {/* Semester Tabs */}
          <div className="flex flex-wrap gap-2">
            {myResults.map((res) => {
              const isCurrent = Number(activeResult.semester) === Number(res.semester);
              return (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setSelectedSem(res.semester)}
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'border-purple-500 bg-purple-600 text-white shadow-md'
                      : 'border-slate-700/80 bg-navy-900 text-slate-300 hover:border-purple-500/50'
                  }`}
                >
                  Semester {res.semester} • SGPA {(res.sgpa || calculateSGPA(res.subjects)).toFixed(2)}
                </button>
              );
            })}
          </div>

          {/* Subject-Wise Marks Analytics & Improvement Insights */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BarChartCard
                title={`Semester ${activeResult.semester} Subject-Wise Marks (%)`}
                subtitle="Internal + External total score percentage by subject"
                data={(activeResult.subjects || []).map((s) => {
                  const total = (Number(s.internal) || 0) + (Number(s.external) || 0);
                  const max = Number(s.maxMarks) || 100;
                  return {
                    label: s.code || s.name.split(' ').slice(0, 2).join(' '),
                    value: Math.round((total / max) * 100)
                  };
                })}
                valueSuffix="%"
              />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <SubjectAccuracyChartCard
                title="Subject Proficiency & Target"
                subtitle="Subjects below 75% highlighted for focused revision"
                items={(activeResult.subjects || []).map((s) => {
                  const total = (Number(s.internal) || 0) + (Number(s.external) || 0);
                  const max = Number(s.maxMarks) || 100;
                  return {
                    label: s.name,
                    value: Math.round((total / max) * 100),
                    meta: `${total}/${max}`
                  };
                })}
                benchmark={75}
              />
              {(() => {
                const needFocus = (activeResult.subjects || []).filter((s) => {
                  const total = (Number(s.internal) || 0) + (Number(s.external) || 0);
                  const max = Number(s.maxMarks) || 100;
                  return (total / max) * 100 < 75;
                });
                return needFocus.length > 0 ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-1.5">
                    <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4" />
                      Subjects Identified for Improvement ({needFocus.length})
                    </p>
                    <p className="text-slate-300">
                      {needFocus.map((s) => s.name).join(', ')} scored below 75%. Practice targeted MCQs or consult AI Study Assistant.
                    </p>
                    <Link to="/student/assessments" className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300 pt-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Open Daily Assessment Analytics →
                    </Link>
                  </div>
                ) : null;
              })()}
            </div>
          </div>

          {/* Marksheet Card */}
          <div className="glass-card overflow-hidden">
            <div className="border-b border-slate-800 bg-gradient-to-r from-navy-900 to-navy-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Semester {activeResult.semester} Statement of Marks
                </h2>
                <p className="text-xs text-slate-400">
                  {user?.name} • Roll No: {user?.rollNo || activeResult.rollNo} • {activeResult.examSession}
                </p>
              </div>
              <StatusBadge status="Pass" />
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-4">Code</th>
                    <th className="py-3 pr-4">Subject Name</th>
                    <th className="py-3 pr-4 text-right">Credits</th>
                    <th className="py-3 pr-4 text-right">Internal</th>
                    <th className="py-3 pr-4 text-right">External</th>
                    <th className="py-3 pr-4 text-right">Total</th>
                    <th className="py-3 pr-4 text-right">Max</th>
                    <th className="py-3 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(activeResult.subjects || []).map((sub) => {
                    const total = (Number(sub.internal) || 0) + (Number(sub.external) || 0);
                    const max = Number(sub.maxMarks) || 100;
                    const { grade } = calculateGrade(total, max);
                    return (
                      <tr key={sub.code + sub.name} className="hover:bg-navy-800/40">
                        <td className="py-3.5 pr-4 font-mono text-xs text-purple-300">{sub.code}</td>
                        <td className="py-3.5 pr-4 font-medium text-white">{sub.name}</td>
                        <td className="py-3.5 pr-4 text-right text-slate-300">{sub.credits || 4}</td>
                        <td className="py-3.5 pr-4 text-right font-mono text-slate-300">{sub.internal}</td>
                        <td className="py-3.5 pr-4 text-right font-mono text-slate-300">{sub.external}</td>
                        <td className="py-3.5 pr-4 text-right font-mono font-bold text-white">{total}</td>
                        <td className="py-3.5 pr-4 text-right font-mono text-slate-400">{max}</td>
                        <td className="py-3.5 text-center">
                          <span
                            className={`badge ${
                              grade === 'F'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {grade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
