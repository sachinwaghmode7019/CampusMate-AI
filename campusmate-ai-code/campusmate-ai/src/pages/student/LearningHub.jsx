import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  CalendarDays,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  ExternalLink,
  Bot,
  ClipboardCheck,
  FileText,
  PlayCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import {
  createCollectionItem,
  updateCollectionItem,
  deleteCollectionItem
} from '../../services/storageService';
import { ASSESSMENT_SUBJECTS } from '../../utils/assessmentUtils';
import { formatDate, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal } from '../../components/common/UIPrimitives';

export default function LearningHub() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['videoLectures', 'studyPlans', 'timetable']);

  const [tab, setTab] = useState('videos');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [activeVideo, setActiveVideo] = useState(null);

  // Study Planner Form
  const [planForm, setPlanForm] = useState({
    title: '',
    subject: 'Machine Learning',
    targetDate: new Date().toISOString().slice(0, 10),
    durationMinutes: 45,
    priority: 'High'
  });
  const [savingPlan, setSavingPlan] = useState(false);

  const videos = useMemo(() => {
    return (data.videoLectures || []).filter(
      (v) => subjectFilter === 'All' || v.subject === subjectFilter
    );
  }, [data.videoLectures, subjectFilter]);

  const myPlans = useMemo(() => {
    return (data.studyPlans || [])
      .filter((p) => p.studentId === user?.id)
      .sort((a, b) => Number(a.completed) - Number(b.completed) || String(a.targetDate).localeCompare(String(b.targetDate)));
  }, [data.studyPlans, user?.id]);

  const weeklyTimetable = useMemo(() => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const list = (data.timetable || []).filter(
      (t) => !user?.department || t.department === user.department || t.department === 'All'
    );
    return days.map((day) => ({
      day,
      lectures: list
        .filter((t) => t.dayOfWeek === day)
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
    }));
  }, [data.timetable, user?.department]);

  const handleAddPlan = async (e) => {
    e.preventDefault();
    const title = sanitizeText(planForm.title, 160);
    if (!title) return;
    setSavingPlan(true);
    try {
      await createCollectionItem('studyPlans', {
        studentId: user.id,
        title,
        subject: planForm.subject,
        targetDate: planForm.targetDate,
        durationMinutes: Number(planForm.durationMinutes) || 45,
        priority: planForm.priority,
        completed: false
      });
      setPlanForm((prev) => ({ ...prev, title: '' }));
      showToast('Study goal added to Personal Study Planner.');
    } finally {
      setSavingPlan(false);
    }
  };

  const togglePlan = async (plan) => {
    await updateCollectionItem('studyPlans', plan.id, { completed: !plan.completed });
  };

  if (loading) return <LoadingState message="Loading Smart Learning Hub..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Learning Hub & Study Planner"
        subtitle="Access recorded university lectures, organize personal study schedules, and launch AI-assisted revision."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/student/assessments" className="btn-secondary text-xs py-2">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Daily Assessments
            </Link>
            <Link to="/student/ai-solver" className="btn-primary text-xs py-2">
              <Bot className="h-3.5 w-3.5" />
              AI Study Assistant
            </Link>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'videos', label: `Video Lecture Library (${(data.videoLectures || []).length})`, icon: Video },
          { key: 'planner', label: `Personal Study Planner (${myPlans.length})`, icon: CalendarDays },
          { key: 'timetable', label: 'Weekly Class Timetable', icon: FileText }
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

      {/* TAB 1: VIDEO LECTURE LIBRARY */}
      {tab === 'videos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">Curated faculty video modules & concept walkthroughs</p>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="input-field sm:w-64 text-xs py-2"
            >
              <option value="All">All Subjects</option>
              {Array.from(new Set((data.videoLectures || []).map((v) => v.subject))).map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {videos.length === 0 ? (
            <EmptyState icon={Video} title="No lectures match filter" description="Select All Subjects to view available video modules." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {videos.map((vid) => (
                <div key={vid.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">
                        {vid.subject}
                      </span>
                      <span className="font-mono text-slate-400">{vid.duration} • {vid.level}</span>
                    </div>
                    <h3 className="font-bold text-white">{vid.title}</h3>
                    <p className="text-xs text-slate-400">{vid.description}</p>
                    <p className="text-[11px] text-slate-500">Instructor: {vid.instructor}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(vid)}
                    className="btn-primary w-full text-xs py-2.5"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Open Lecture Notes & Video
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERSONAL STUDY PLANNER */}
      {tab === 'planner' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleAddPlan} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold text-white">Schedule Study Task</h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Topic / Study Goal</label>
              <input
                type="text"
                required
                value={planForm.title}
                onChange={(e) => setPlanForm({ ...planForm, title: e.target.value })}
                placeholder="e.g., Solve 2023 SPPU AIML Paper"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
              <select
                value={planForm.subject}
                onChange={(e) => setPlanForm({ ...planForm, subject: e.target.value })}
                className="input-field"
              >
                {ASSESSMENT_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
                <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                <option value="Operating Systems">Operating Systems</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Target Date</label>
                <input
                  type="date"
                  value={planForm.targetDate}
                  onChange={(e) => setPlanForm({ ...planForm, targetDate: e.target.value })}
                  className="input-field text-xs py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mins</label>
                <input
                  type="number"
                  min="15"
                  max="300"
                  value={planForm.durationMinutes}
                  onChange={(e) => setPlanForm({ ...planForm, durationMinutes: e.target.value })}
                  className="input-field text-xs py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Priority</label>
                <select
                  value={planForm.priority}
                  onChange={(e) => setPlanForm({ ...planForm, priority: e.target.value })}
                  className="input-field text-xs py-2"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={savingPlan} className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              Add Study Task
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-bold text-white">
              Your Study Roadmap ({myPlans.filter((p) => p.completed).length}/{myPlans.length} Completed)
            </h2>
            {myPlans.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No study tasks scheduled" description="Create focused study blocks to track your weekly progress." />
            ) : (
              myPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="glass-card p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => togglePlan(plan)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    {plan.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${plan.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                        {plan.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {plan.subject} • {plan.durationMinutes} min • {plan.priority} Priority • Due {formatDate(plan.targetDate)}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCollectionItem('studyPlans', plan.id)}
                    className="text-rose-400 hover:text-rose-300 p-1 shrink-0"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WEEKLY TIMETABLE */}
      {tab === 'timetable' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {weeklyTimetable.map((slot) => (
            <div key={slot.day} className="glass-card p-4 space-y-3">
              <h3 className="text-sm font-bold text-blue-300 border-b border-slate-800 pb-2">{slot.day}</h3>
              {slot.lectures.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">No scheduled sessions.</p>
              ) : (
                <div className="space-y-2">
                  {slot.lectures.map((lec) => (
                    <div key={lec.id} className="rounded-lg border border-slate-800 bg-navy-950/60 p-2.5 text-xs">
                      <div className="flex justify-between font-mono text-[11px] text-slate-400">
                        <span>{lec.startTime}–{lec.endTime}</span>
                        <span>{lec.room}</span>
                      </div>
                      <p className="font-semibold text-white mt-0.5">{lec.subjectName}</p>
                      <p className="text-[11px] text-slate-400">{lec.facultyName} ({lec.type})</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Video Lecture Modal */}
      <Modal
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title || ''}
        subtitle={activeVideo ? `${activeVideo.subject} • ${activeVideo.instructor} • ${activeVideo.duration}` : ''}
        maxWidth="max-w-2xl"
      >
        {activeVideo && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-300 leading-relaxed">{activeVideo.description}</p>
            <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-2">
              <p className="font-semibold text-blue-300">Key Lecture Takeaways</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {(activeVideo.keyTakeaways || []).map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
            <div className="flex items-center justify-between pt-2">
              <Link to="/student/ai-solver" className="text-blue-400 hover:text-blue-300 font-medium">
                Ask AI Doubt Assistant about this topic →
              </Link>
              {activeVideo.videoUrl && (
                <a
                  href={activeVideo.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs py-2"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Watch Video Lecture
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
