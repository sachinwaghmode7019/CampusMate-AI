import { useMemo, useState } from 'react';
import { Award, Trash2, Search } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { deleteCollectionItem } from '../../services/storageService';
import { calculateSGPA } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState } from '../../components/common/UIPrimitives';
import FacultyMarks from '../faculty/FacultyMarks';

export default function AdminResults() {
  const { data, loading } = useCampusData(['results']);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);

  const results = useMemo(() => {
    const q = search.toLowerCase();
    return (data.results || [])
      .filter(
        (r) =>
          !q ||
          r.studentName?.toLowerCase().includes(q) ||
          r.rollNo?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q)
      )
      .sort((a, b) => Number(b.semester) - Number(a.semester));
  }, [data.results, search]);

  if (loading) return <LoadingState message="Loading semester results..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Semester Results"
        subtitle="Inspect published marksheets across students or publish new semester grades."
        actions={
          <button
            type="button"
            onClick={() => setShowEditor((prev) => !prev)}
            className="btn-primary text-xs"
          >
            {showEditor ? 'Hide Marksheet Editor' : 'Open Marksheet Editor'}
          </button>
        }
      />

      {showEditor && (
        <div className="rounded-2xl border border-purple-500/30 bg-navy-900/40 p-4">
          <FacultyMarks />
        </div>
      )}

      <div className="relative sm:w-80">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student, roll no, dept..."
          className="input-field pl-10"
        />
      </div>

      {results.length === 0 ? (
        <EmptyState icon={Award} title="No published results" description="Use the marksheet editor to publish results." />
      ) : (
        <div className="glass-card overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Roll No</th>
                <th className="py-3 pr-4">Semester</th>
                <th className="py-3 pr-4">Subjects</th>
                <th className="py-3 pr-4">SGPA</th>
                <th className="py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {results.map((res) => (
                <tr key={res.id} className="hover:bg-navy-800/40">
                  <td className="py-3.5 pr-4 font-semibold text-white">
                    {res.studentName}
                    <span className="ml-2 text-xs text-slate-400">({res.department})</span>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-purple-300">{res.rollNo}</td>
                  <td className="py-3.5 pr-4 text-xs text-slate-300">
                    Sem {res.semester} • {res.examSession}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-300">{(res.subjects || []).length} courses</td>
                  <td className="py-3.5 pr-4 font-bold text-emerald-400">
                    {(res.sgpa || calculateSGPA(res.subjects)).toFixed(2)}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCollectionItem('results', res.id);
                        showToast('Result deleted.', 'info');
                      }}
                      className="text-rose-400 hover:text-rose-300 p-1"
                      title="Delete result"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
