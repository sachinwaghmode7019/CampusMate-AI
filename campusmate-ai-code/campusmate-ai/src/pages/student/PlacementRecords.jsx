import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  TrendingUp,
  Award,
  Search,
  BookOpen,
  Download,
  FileText,
  Code2,
  Building2,
  Send,
  CheckCircle2,
  Save
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { createCollectionItem, upsertCollectionItem } from '../../services/storageService';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, StatCard, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';
import { BarChartCard, DonutChartCard } from '../../components/common/SvgCharts';
import CodingPracticePanel from './CodingPracticePanel';

export default function PlacementRecords() {
  const { user } = useAuth();
  const { data, loading } = useCampusData([
    'placements',
    'interviewPrep',
    'opportunities',
    'jobApplications',
    'resumes'
  ]);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('records');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [oppTypeFilter, setOppTypeFilter] = useState('All');

  // Resume Builder State
  const [resume, setResume] = useState({
    id: '',
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || 'CSE',
    rollNo: user?.rollNo || '',
    summary: '',
    skills: '',
    education: '',
    projects: '',
    experience: '',
    achievements: ''
  });
  const [savingResume, setSavingResume] = useState(false);

  const placements = data.placements || [];
  const prepGuides = data.interviewPrep || [];
  const opportunities = data.opportunities || [];
  const myApplications = useMemo(
    () =>
      (data.jobApplications || [])
        .filter((a) => a.studentId === user?.id)
        .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)),
    [data.jobApplications, user?.id]
  );

  useEffect(() => {
    const saved = (data.resumes || []).find((r) => r.studentId === user?.id);
    if (saved) {
      setResume(saved);
    } else if (user) {
      setResume((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        department: prev.department || user.department || 'CSE',
        rollNo: prev.rollNo || user.rollNo || ''
      }));
    }
  }, [data.resumes, user]);

  const years = useMemo(() => {
    return Array.from(new Set(placements.map((p) => String(p.year)))).sort((a, b) => Number(b) - Number(a));
  }, [placements]);

  const filtered = useMemo(() => {
    return placements
      .filter((p) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q || p.company?.toLowerCase().includes(q) || p.role?.toLowerCase().includes(q);
        const matchYear = yearFilter === 'All' || String(p.year) === yearFilter;
        const matchDept = deptFilter === 'All' || p.department === deptFilter || p.department === 'All';
        return matchSearch && matchYear && matchDept;
      })
      .sort((a, b) => Number(b.packageLpa) - Number(a.packageLpa));
  }, [placements, search, yearFilter, deptFilter]);

  const stats = useMemo(() => {
    if (!placements.length) return { highest: 0, avg: 0, totalOffers: 0 };
    const highest = Math.max(...placements.map((p) => Number(p.packageLpa) || 0));
    const totalOffers = placements.reduce((acc, p) => acc + (Number(p.studentsPlaced) || 0), 0);
    const weightedCtc = placements.reduce(
      (acc, p) => acc + (Number(p.packageLpa) || 0) * (Number(p.studentsPlaced) || 1),
      0
    );
    const avg = totalOffers > 0 ? (weightedCtc / totalOffers).toFixed(1) : 0;
    return { highest, avg, totalOffers };
  }, [placements]);

  const topPackageChart = useMemo(() => {
    return [...placements]
      .sort((a, b) => Number(b.packageLpa) - Number(a.packageLpa))
      .slice(0, 6)
      .map((p) => ({ label: p.company.split(' ')[0], value: Number(p.packageLpa) }));
  }, [placements]);

  const offersByDept = useMemo(() => {
    const map = {};
    placements.forEach((p) => {
      const k = p.department || 'All';
      map[k] = (map[k] || 0) + (Number(p.studentsPlaced) || 0);
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [placements]);

  const downloadPrepSheet = (guide) => {
    downloadAsPdf({
      filename: `${guide.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`,
      title: guide.title,
      subtitle: `${guide.category} | Difficulty: ${guide.difficulty}`,
      lines: [
        'Summary:',
        guide.summary,
        '',
        'Key Topics Checklist:',
        ...(guide.keyTopics || []).map((t, i) => `${i + 1}. ${t}`)
      ]
    });
    showToast(`Downloaded "${guide.title}.pdf"`);
  };

  const handleApplyOpportunity = async (opp) => {
    if (myApplications.some((a) => a.opportunityId === opp.id)) {
      showToast('You have already applied to this opportunity.', 'info');
      return;
    }
    await createCollectionItem('jobApplications', {
      opportunityId: opp.id,
      company: opp.company,
      role: opp.role,
      type: opp.type,
      studentId: user.id,
      studentName: user.name,
      rollNo: user.rollNo || '',
      resumeTitle: `${resume.fullName || user.name} — ${resume.department || user.department} Resume`,
      status: 'Applied',
      notes: 'Application submitted via CampusMate Career Portal.',
      appliedAt: new Date().toISOString()
    });
    showToast(`Applied to ${opp.company} (${opp.role})!`);
  };

  const handleSaveResume = async (e) => {
    e.preventDefault();
    setSavingResume(true);
    try {
      const docId = resume.id || `res-profile-${user.id}`;
      await upsertCollectionItem('resumes', docId, {
        studentId: user.id,
        fullName: sanitizeText(resume.fullName, 100),
        email: sanitizeText(resume.email, 120),
        phone: sanitizeText(resume.phone, 40),
        department: sanitizeText(resume.department, 20),
        rollNo: sanitizeText(resume.rollNo, 30),
        summary: sanitizeMultiline(resume.summary, 1000),
        skills: sanitizeMultiline(resume.skills, 600),
        education: sanitizeMultiline(resume.education, 600),
        projects: sanitizeMultiline(resume.projects, 1500),
        experience: sanitizeMultiline(resume.experience, 1000),
        achievements: sanitizeMultiline(resume.achievements, 800),
        updatedAt: new Date().toISOString()
      });
      showToast('Resume profile saved to database!');
    } finally {
      setSavingResume(false);
    }
  };

  const handleDownloadResumePdf = () => {
    downloadAsPdf({
      filename: `resume-${(resume.rollNo || user?.name || 'student').toLowerCase().replace(/\s+/g, '-')}.pdf`,
      title: resume.fullName || user?.name || 'CANDIDATE RESUME',
      subtitle: `${resume.department} • Roll No: ${resume.rollNo || 'N/A'} • ${resume.email} • ${resume.phone}`,
      lines: [
        'PROFESSIONAL SUMMARY',
        resume.summary || 'Engineering undergraduate focused on software development and problem solving.',
        '',
        'TECHNICAL SKILLS',
        resume.skills || 'C, C++, Python, Java, SQL',
        '',
        'EDUCATION',
        resume.education || 'B.E. Engineering — CampusMate Institute of Technology',
        '',
        'PROJECTS',
        ...(resume.projects || 'Academic Capstone Project').split('\n'),
        '',
        'EXPERIENCE & INTERNSHIPS',
        ...(resume.experience || 'N/A').split('\n'),
        '',
        'ACHIEVEMENTS',
        ...(resume.achievements || 'N/A').split('\n')
      ]
    });
    showToast('Downloaded ATS-formatted Resume PDF!');
  };

  if (loading) return <LoadingState message="Loading Career & Placement Portal..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career & Placement Portal"
        subtitle="Explore placement analytics, apply for internships & drives, build your resume, and practice multi-language coding."
      />

      {/* Portal Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'records', label: 'Placement Analytics & Prep', icon: TrendingUp },
          { key: 'opportunities', label: `Internships & Job Tracker (${opportunities.length})`, icon: Briefcase },
          { key: 'resume', label: 'Resume Builder', icon: FileText },
          { key: 'coding', label: 'Coding Practice (C/C++/Py/Java)', icon: Code2 }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === t.key
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-700/80 bg-navy-900 text-slate-300 hover:border-blue-500/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: EXISTING PLACEMENT RECORDS & PREP HUB */}
      {activeTab === 'records' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard title="Highest Package" value={`${stats.highest} LPA`} subtitle="Top campus offer" icon={Award} accent="purple" />
            <StatCard title="Weighted Average CTC" value={`${stats.avg} LPA`} subtitle="Across recorded offers" icon={TrendingUp} accent="emerald" />
            <StatCard title="Total Students Placed" value={stats.totalOffers} subtitle={`Across ${placements.length} hiring drives`} icon={Briefcase} accent="sky" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BarChartCard title="Top Package Offers by Company (LPA)" subtitle="Highest annual compensation packages" data={topPackageChart} valueSuffix=" L" barColor="url(#emeraldBar)" />
            <DonutChartCard title="Offers Distribution by Department" subtitle="Students placed across branches" segments={offersByDept} />
          </div>

          <div className="glass-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-white">Company-Wise Placement History</h3>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Company or role..." className="input-field pl-9 py-2 text-xs sm:w-48" />
                </div>
                <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="input-field py-2 text-xs sm:w-32">
                  <option value="All">All Years</option>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field py-2 text-xs sm:w-36">
                  <option value="All">All Depts</option>
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="AIDS">AIDS</option>
                  <option value="AIML">AIML</option>
                  <option value="ECE">ECE</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState icon={Briefcase} title="No placement drives match" description="Adjust your search or year filter." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-3 pr-4">Company</th>
                      <th className="py-3 pr-4">Year</th>
                      <th className="py-3 pr-4">Job Role</th>
                      <th className="py-3 pr-4">Package</th>
                      <th className="py-3 pr-4">Hired</th>
                      <th className="py-3 pr-4">Branch</th>
                      <th className="py-3">Eligibility & Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-navy-800/40 transition-colors">
                        <td className="py-3.5 pr-4 font-bold text-white">{item.company}</td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-slate-300">{item.year}</td>
                        <td className="py-3.5 pr-4 text-slate-200">{item.role}</td>
                        <td className="py-3.5 pr-4 font-semibold text-emerald-400">{item.packageLpa} LPA</td>
                        <td className="py-3.5 pr-4 text-slate-200">{item.studentsPlaced}</td>
                        <td className="py-3.5 pr-4"><span className="badge bg-purple-500/15 text-purple-300 border border-purple-500/30">{item.department}</span></td>
                        <td className="py-3.5 text-xs text-slate-400">{item.criteria}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Technical Interview Preparation Resources</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {prepGuides.map((guide) => (
                <div key={guide.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">{guide.category}</span>
                      <span className="text-xs text-slate-400">{guide.difficulty}</span>
                    </div>
                    <h3 className="font-bold text-white">{guide.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{guide.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(guide.keyTopics || []).map((t) => (
                        <span key={t} className="rounded-lg bg-navy-950 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-300">{t}</span>
                      ))}
                    </div>
                  </div>
                  <button type="button" onClick={() => downloadPrepSheet(guide)} className="btn-secondary w-full text-xs py-2">
                    <Download className="h-3.5 w-3.5" />
                    Download Prep Roadmap (PDF)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERNSHIPS, PLACEMENT ANNOUNCEMENTS & APPLICATION TRACKER */}
      {activeTab === 'opportunities' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">Active Internships & Placement Drives</h2>
            <select
              value={oppTypeFilter}
              onChange={(e) => setOppTypeFilter(e.target.value)}
              className="input-field sm:w-48 text-xs py-2"
            >
              <option value="All">All Opportunities</option>
              <option value="Internship">Internships Only</option>
              <option value="Placement Drive">Placement Drives</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {opportunities
              .filter((o) => oppTypeFilter === 'All' || o.type === oppTypeFilter)
              .map((opp) => {
                const applied = myApplications.find((a) => a.opportunityId === opp.id);
                return (
                  <div key={opp.id} className="glass-card p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">{opp.type}</span>
                        <span className="font-mono text-xs text-amber-300">Deadline: {formatDate(opp.deadline)}</span>
                      </div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-blue-400" />
                        {opp.company} — {opp.role}
                      </h3>
                      <p className="text-xs text-emerald-400 font-semibold">{opp.stipendOrCtc} • {opp.location}</p>
                      <p className="text-xs text-slate-300">{opp.description}</p>
                      <p className="text-[11px] text-slate-400">Eligibility: {opp.eligibility} ({opp.department})</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      {applied ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          Applied ({applied.status})
                        </span>
                      ) : (
                        <button type="button" onClick={() => handleApplyOpportunity(opp)} className="btn-primary text-xs py-2">
                          <Send className="h-3.5 w-3.5" />
                          Apply with Saved Resume
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="glass-card p-5 space-y-3">
            <h3 className="text-base font-bold text-white">Your Job Application Tracker ({myApplications.length})</h3>
            {myApplications.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">Apply to an internship or placement drive above to track status.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-4">Company & Role</th>
                      <th className="py-2.5 pr-4">Type</th>
                      <th className="py-2.5 pr-4">Applied</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {myApplications.map((app) => (
                      <tr key={app.id}>
                        <td className="py-3 pr-4 font-semibold text-white">{app.company} — {app.role}</td>
                        <td className="py-3 pr-4 text-slate-300">{app.type}</td>
                        <td className="py-3 pr-4 font-mono text-slate-400">{formatDateTime(app.appliedAt)}</td>
                        <td className="py-3 pr-4"><StatusBadge status={app.status === 'Shortlisted' || app.status === 'Offer' ? 'Present' : 'Pending'} /> <span className="ml-1 text-slate-300">{app.status}</span></td>
                        <td className="py-3 text-slate-400">{app.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: RESUME BUILDER */}
      {activeTab === 'resume' && (
        <form onSubmit={handleSaveResume} className="glass-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">ATS Engineering Resume Builder</h2>
              <p className="text-xs text-slate-400">Save your profile and export a clean PDF for campus drives.</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleDownloadResumePdf} className="btn-secondary text-xs py-2">
                <Download className="h-3.5 w-3.5" />
                Export Resume PDF
              </button>
              <button type="submit" disabled={savingResume} className="btn-primary text-xs py-2">
                <Save className="h-3.5 w-3.5" />
                {savingResume ? 'Saving...' : 'Save Resume'}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <input type="text" required value={resume.fullName} onChange={(e) => setResume({ ...resume, fullName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input type="email" required value={resume.email} onChange={(e) => setResume({ ...resume, email: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
              <input type="text" value={resume.phone} onChange={(e) => setResume({ ...resume, phone: e.target.value })} className="input-field" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Career Summary</label>
            <textarea rows={2} value={resume.summary} onChange={(e) => setResume({ ...resume, summary: e.target.value })} className="input-field" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Technical Skills</label>
              <textarea rows={3} value={resume.skills} onChange={(e) => setResume({ ...resume, skills: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Education & CGPA</label>
              <textarea rows={3} value={resume.education} onChange={(e) => setResume({ ...resume, education: e.target.value })} className="input-field" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Engineering Projects</label>
              <textarea rows={4} value={resume.projects} onChange={(e) => setResume({ ...resume, projects: e.target.value })} className="input-field" />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Internships & Experience</label>
                <textarea rows={2} value={resume.experience} onChange={(e) => setResume({ ...resume, experience: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Achievements & Certifications</label>
                <textarea rows={2} value={resume.achievements} onChange={(e) => setResume({ ...resume, achievements: e.target.value })} className="input-field" />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 4: CODING PRACTICE */}
      {activeTab === 'coding' && <CodingPracticePanel />}
    </div>
  );
}
