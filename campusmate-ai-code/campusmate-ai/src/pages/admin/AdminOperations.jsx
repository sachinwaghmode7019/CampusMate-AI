import { useMemo, useState } from 'react';
import {
  Calendar,
  Megaphone,
  FileBarChart2,
  Plus,
  Trash2,
  Download,
  Sparkles,
  MessageSquarePlus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import {
  createCollectionItem,
  updateCollectionItem,
  deleteCollectionItem
} from '../../services/storageService';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, StatusBadge } from '../../components/common/UIPrimitives';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AdminOperations() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData([
    'timetable',
    'announcements',
    'campusEvents',
    'portalFeedback',
    'departments',
    'users',
    'attendance',
    'results',
    'assessmentAttempts'
  ]);

  const [tab, setTab] = useState('timetable');

  // Timetable Form
  const [ttForm, setTtForm] = useState({
    department: 'CSE',
    semester: 5,
    dayOfWeek: 'Monday',
    startTime: '09:00',
    endTime: '10:00',
    subjectCode: '',
    subjectName: '',
    facultyId: '',
    room: 'LH-301',
    type: 'Lecture'
  });

  // Announcement Form
  const [annForm, setAnnForm] = useState({
    title: '',
    category: 'Academic',
    targetRole: 'all',
    priority: 'Important',
    content: ''
  });

  // Event Form
  const [evtForm, setEvtForm] = useState({
    title: '',
    category: 'Technical',
    date: new Date().toISOString().slice(0, 10),
    time: '10:00 AM – 01:00 PM',
    venue: 'Main Auditorium',
    organizer: 'Department Society',
    description: ''
  });

  const [fbResponses, setFbResponses] = useState({});

  const facultyList = (data.users || []).filter((u) => u.role === 'faculty');

  const handleAddTimetable = async (e) => {
    e.preventDefault();
    const subjectName = sanitizeText(ttForm.subjectName, 100);
    if (!subjectName) return;
    const fac = facultyList.find((f) => f.id === (ttForm.facultyId || facultyList[0]?.id));
    await createCollectionItem('timetable', {
      ...ttForm,
      semester: Number(ttForm.semester) || 5,
      subjectCode: sanitizeText(ttForm.subjectCode, 20).toUpperCase() || 'SUB',
      subjectName,
      facultyId: fac?.id || '',
      facultyName: fac?.name || 'Faculty',
      room: sanitizeText(ttForm.room, 40) || 'LH-101'
    });
    setTtForm((prev) => ({ ...prev, subjectCode: '', subjectName: '' }));
    showToast('Timetable slot added.');
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    const title = sanitizeText(annForm.title, 150);
    const content = sanitizeMultiline(annForm.content, 1200);
    if (!title || !content) return;
    await createCollectionItem('announcements', {
      ...annForm,
      title,
      content,
      department: 'All',
      postedBy: user.id,
      postedByName: user.name
    });
    await createCollectionItem('notifications', {
      userId: annForm.targetRole,
      title,
      message: content.slice(0, 140),
      type: 'announcement',
      link: '/student/utilities',
      readBy: []
    });
    setAnnForm({ title: '', category: 'Academic', targetRole: 'all', priority: 'Important', content: '' });
    showToast('Announcement published and notifications dispatched!');
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    const title = sanitizeText(evtForm.title, 140);
    if (!title) return;
    await createCollectionItem('campusEvents', {
      ...evtForm,
      title,
      description: sanitizeMultiline(evtForm.description, 800),
      rsvpUserIds: []
    });
    setEvtForm((prev) => ({ ...prev, title: '', description: '' }));
    showToast('Campus event added to Event Calendar!');
  };

  const deptReports = useMemo(() => {
    const depts = data.departments || [];
    const users = data.users || [];
    const attendance = data.attendance || [];
    const attempts = data.assessmentAttempts || [];
    return depts.map((d) => {
      const stuCount = users.filter((u) => u.role === 'student' && u.department === d.code).length;
      const deptAtt = attendance.filter((a) => a.department === d.code);
      const attPct = deptAtt.length
        ? Math.round((deptAtt.filter((a) => a.status === 'Present').length / deptAtt.length) * 100)
        : 0;
      const deptAttempts = attempts.filter((a) => a.department === d.code);
      const avgAssessment = deptAttempts.length
        ? Number((deptAttempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / deptAttempts.length).toFixed(1))
        : 0;
      return {
        code: d.code,
        name: d.name,
        students: stuCount,
        attendancePct: attPct,
        assessmentCount: deptAttempts.length,
        avgAssessment
      };
    });
  }, [data.departments, data.users, data.attendance, data.assessmentAttempts]);

  const downloadInstitutionalReport = () => {
    downloadAsPdf({
      filename: 'campusmate-institutional-academic-report.pdf',
      title: 'INSTITUTIONAL ATTENDANCE & ACADEMIC ASSESSMENT REPORT',
      subtitle: 'CampusMate Institute of Technology — Administration',
      lines: [
        'DEPT    STUDENTS   ATTENDANCE %   ASSESSMENTS   MEAN SCORE %',
        '----------------------------------------------------------------',
        ...deptReports.map(
          (r) =>
            `${String(r.code).padEnd(8)}${String(r.students).padEnd(11)}${String(r.attendancePct + '%').padEnd(15)}${String(r.assessmentCount).padEnd(14)}${r.avgAssessment}%`
        )
      ]
    });
    showToast('Downloaded Institutional Report PDF.');
  };

  if (loading) return <LoadingState message="Loading Admin Operations..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable, Announcements, Events & Reports"
        subtitle="Manage weekly class schedules, institutional notices, campus events, portal feedback, and academic reports."
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'timetable', label: `Timetable (${(data.timetable || []).length})`, icon: Calendar },
          { key: 'announcements', label: `Announcements (${(data.announcements || []).length})`, icon: Megaphone },
          { key: 'events', label: `Events & Feedback`, icon: Sparkles },
          { key: 'reports', label: 'Attendance & Academic Reports', icon: FileBarChart2 }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.key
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

      {/* TAB 1: TIMETABLE MANAGEMENT */}
      {tab === 'timetable' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleAddTimetable} className="lg:col-span-2 glass-card p-5 space-y-3 h-fit">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-400" />
              Add Lecture / Lab Slot
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <select value={ttForm.department} onChange={(e) => setTtForm({ ...ttForm, department: e.target.value })} className="input-field text-xs">
                {(data.departments || []).map((d) => <option key={d.id} value={d.code}>{d.code}</option>)}
              </select>
              <select value={ttForm.semester} onChange={(e) => setTtForm({ ...ttForm, semester: Number(e.target.value) })} className="input-field text-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
              </select>
              <select value={ttForm.dayOfWeek} onChange={(e) => setTtForm({ ...ttForm, dayOfWeek: e.target.value })} className="input-field text-xs">
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" placeholder="Start (09:00)" value={ttForm.startTime} onChange={(e) => setTtForm({ ...ttForm, startTime: e.target.value })} className="input-field text-xs" />
              <input type="text" placeholder="End (10:00)" value={ttForm.endTime} onChange={(e) => setTtForm({ ...ttForm, endTime: e.target.value })} className="input-field text-xs" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="text" placeholder="Code (CS501)" value={ttForm.subjectCode} onChange={(e) => setTtForm({ ...ttForm, subjectCode: e.target.value })} className="input-field text-xs" />
              <input type="text" required placeholder="Subject Name" value={ttForm.subjectName} onChange={(e) => setTtForm({ ...ttForm, subjectName: e.target.value })} className="input-field text-xs col-span-2" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select value={ttForm.facultyId || facultyList[0]?.id || ''} onChange={(e) => setTtForm({ ...ttForm, facultyId: e.target.value })} className="input-field text-xs col-span-2">
                {facultyList.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <input type="text" placeholder="Room" value={ttForm.room} onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })} className="input-field text-xs" />
            </div>
            <button type="submit" className="btn-primary w-full">Save Timetable Slot</button>
          </form>

          <div className="lg:col-span-3 glass-card overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Day & Time</th>
                  <th className="py-2.5 pr-3">Batch</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Faculty / Room</th>
                  <th className="py-2.5 text-right">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(data.timetable || []).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 pr-3 font-mono text-blue-300">{t.dayOfWeek} {t.startTime}–{t.endTime}</td>
                    <td className="py-2.5 pr-3">{t.department} S{t.semester}</td>
                    <td className="py-2.5 pr-3 font-medium text-white">{t.subjectCode} {t.subjectName}</td>
                    <td className="py-2.5 pr-3 text-slate-400">{t.facultyName} • {t.room}</td>
                    <td className="py-2.5 text-right">
                      <button type="button" onClick={() => deleteCollectionItem('timetable', t.id)} className="text-rose-400 p-1">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENTS */}
      {tab === 'announcements' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handlePublishAnnouncement} className="lg:col-span-2 glass-card p-5 space-y-3 h-fit">
            <h2 className="text-base font-bold text-white">Publish Official Announcement</h2>
            <input type="text" required placeholder="Announcement Headline" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="input-field" />
            <div className="grid grid-cols-3 gap-2">
              <select value={annForm.category} onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })} className="input-field text-xs">
                <option value="Academic">Academic</option>
                <option value="Examination">Examination</option>
                <option value="Placement">Placement</option>
                <option value="Event">Event</option>
              </select>
              <select value={annForm.targetRole} onChange={(e) => setAnnForm({ ...annForm, targetRole: e.target.value })} className="input-field text-xs">
                <option value="all">All Users</option>
                <option value="student">Students</option>
                <option value="faculty">Faculty</option>
              </select>
              <select value={annForm.priority} onChange={(e) => setAnnForm({ ...annForm, priority: e.target.value })} className="input-field text-xs">
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <textarea rows={4} required placeholder="Official notice content..." value={annForm.content} onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })} className="input-field" />
            <button type="submit" className="btn-primary w-full">Publish & Notify</button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {(data.announcements || []).map((ann) => (
              <div key={ann.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">{ann.category} • {ann.priority}</span>
                    <span className="font-mono text-slate-400">Target: {ann.targetRole} • {formatDateTime(ann.createdAt)}</span>
                  </div>
                  <h3 className="font-bold text-white mt-1">{ann.title}</h3>
                  <p className="text-xs text-slate-300 mt-1">{ann.content}</p>
                </div>
                <button type="button" onClick={() => deleteCollectionItem('announcements', ann.id)} className="text-rose-400 p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EVENTS & PORTAL FEEDBACK */}
      {tab === 'events' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card p-5 space-y-4">
            <h2 className="text-base font-bold text-white">Add Campus Event</h2>
            <form onSubmit={handleAddEvent} className="space-y-3">
              <input type="text" required placeholder="Event Title" value={evtForm.title} onChange={(e) => setEvtForm({ ...evtForm, title: e.target.value })} className="input-field" />
              <div className="grid grid-cols-3 gap-2">
                <select value={evtForm.category} onChange={(e) => setEvtForm({ ...evtForm, category: e.target.value })} className="input-field text-xs">
                  <option value="Technical">Technical</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Club">Club</option>
                  <option value="Examination">Examination</option>
                </select>
                <input type="date" value={evtForm.date} onChange={(e) => setEvtForm({ ...evtForm, date: e.target.value })} className="input-field text-xs" />
                <input type="text" placeholder="Venue" value={evtForm.venue} onChange={(e) => setEvtForm({ ...evtForm, venue: e.target.value })} className="input-field text-xs" />
              </div>
              <textarea rows={2} placeholder="Event summary..." value={evtForm.description} onChange={(e) => setEvtForm({ ...evtForm, description: e.target.value })} className="input-field" />
              <button type="submit" className="btn-primary w-full text-xs">Create Campus Event</button>
            </form>
            <div className="space-y-2 pt-2">
              {(data.campusEvents || []).map((e) => (
                <div key={e.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-white">{e.title}</p>
                    <p className="text-slate-400">{formatDate(e.date)} • {e.venue} • {(e.rsvpUserIds || []).length} RSVPs</p>
                  </div>
                  <button type="button" onClick={() => deleteCollectionItem('campusEvents', e.id)} className="text-rose-400 p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 text-blue-400" />
              Portal Feedback & Suggestions ({(data.portalFeedback || []).length})
            </h2>
            {(data.portalFeedback || []).map((fb) => (
              <div key={fb.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{fb.subject}</span>
                  <StatusBadge status={fb.status === 'Implemented' ? 'Resolved' : 'Pending'} />
                </div>
                <p className="text-slate-300">{fb.message}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Admin response..."
                    value={fbResponses[fb.id] !== undefined ? fbResponses[fb.id] : fb.adminResponse || ''}
                    onChange={(e) => setFbResponses({ ...fbResponses, [fb.id]: e.target.value })}
                    className="input-field py-1.5 text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await updateCollectionItem('portalFeedback', fb.id, {
                        status: 'Implemented',
                        adminResponse: sanitizeText(fbResponses[fb.id] ?? fb.adminResponse, 300) || 'Reviewed and noted.'
                      });
                      showToast('Feedback updated.');
                    }}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ATTENDANCE & ACADEMIC REPORTS */}
      {tab === 'reports' && (
        <div className="glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Department-Wise Attendance & Assessment Report</h2>
              <p className="text-xs text-slate-400">Live institutional metrics aggregated across all departments</p>
            </div>
            <button type="button" onClick={downloadInstitutionalReport} className="btn-primary text-xs py-2">
              <Download className="h-4 w-4" />
              Export Institutional Report (PDF)
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Dept</th>
                  <th className="py-3 pr-4">Department Name</th>
                  <th className="py-3 pr-4 text-right">Students</th>
                  <th className="py-3 pr-4 text-right">Attendance %</th>
                  <th className="py-3 pr-4 text-right">Assessments</th>
                  <th className="py-3 text-right">Mean Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {deptReports.map((r) => (
                  <tr key={r.code}>
                    <td className="py-3 pr-4 font-mono font-bold text-blue-300">{r.code}</td>
                    <td className="py-3 pr-4 font-medium text-white">{r.name}</td>
                    <td className="py-3 pr-4 text-right font-mono text-slate-200">{r.students}</td>
                    <td className="py-3 pr-4 text-right font-mono text-emerald-400">{r.attendancePct}%</td>
                    <td className="py-3 pr-4 text-right font-mono text-slate-300">{r.assessmentCount}</td>
                    <td className="py-3 text-right font-mono text-blue-300">{r.avgAssessment}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
