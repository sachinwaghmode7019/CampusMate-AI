import { useMemo, useState } from 'react';
import {
  Search,
  Mail,
  Phone,
  Clock,
  Send,
  MessageSquare,
  Building2,
  CalendarClock,
  Star,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem } from '../../services/storageService';
import { sanitizeText, sanitizeMultiline, formatDate, formatDateTime } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function TeacherContact() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['users', 'messages', 'appointments', 'teacherFeedback', 'departments']);

  const [activeTab, setActiveTab] = useState('messaging');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  // Messaging Modal
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymousMsg, setIsAnonymousMsg] = useState(false);
  const [sending, setSending] = useState(false);

  // Appointment Form
  const [aptForm, setAptForm] = useState({
    facultyId: '',
    date: new Date().toISOString().slice(0, 10),
    timeSlot: '02:30 PM – 03:00 PM',
    purpose: ''
  });
  const [booking, setBooking] = useState(false);

  // Feedback Form
  const [fbForm, setFbForm] = useState({
    facultyId: '',
    subject: '',
    rating: 5,
    clarityRating: 5,
    responsivenessRating: 5,
    comment: '',
    isAnonymous: true
  });
  const [submittingFb, setSubmittingFb] = useState(false);

  const allFaculty = useMemo(
    () => (data.users || []).filter((u) => u.role === 'faculty' && u.status !== 'inactive'),
    [data.users]
  );

  const facultyList = useMemo(() => {
    return allFaculty.filter((u) => {
      const matchesDept = deptFilter === 'All' || u.department === deptFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.subject?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [allFaculty, deptFilter, search]);

  const myMessages = useMemo(() => {
    return (data.messages || [])
      .filter((m) => m.studentId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.messages, user?.id]);

  const myAppointments = useMemo(() => {
    return (data.appointments || [])
      .filter((a) => a.studentId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.appointments, user?.id]);

  const myFeedbacks = useMemo(() => {
    return (data.teacherFeedback || [])
      .filter((f) => f.studentId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.teacherFeedback, user?.id]);

  const openContactModal = (teacher, anonymousDefault = false) => {
    setSelectedTeacher(teacher);
    setSubject(teacher.subject?.split(',')[0]?.trim() || '');
    setTopic('');
    setMessage('');
    setIsAnonymousMsg(anonymousDefault);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const cleanTopic = sanitizeText(topic, 150);
    const cleanMsg = sanitizeMultiline(message, 2000);
    const cleanSub = sanitizeText(subject, 120);

    if (!cleanTopic || !cleanMsg) {
      showToast('Please enter both a subject/topic and your doubt message.', 'error');
      return;
    }

    setSending(true);
    try {
      await createCollectionItem('messages', {
        studentId: user.id,
        studentName: user.name,
        studentRollNo: user.rollNo || '',
        isAnonymous: isAnonymousMsg,
        facultyId: selectedTeacher.id,
        facultyName: selectedTeacher.name,
        subject: cleanSub || 'General Academic',
        topic: cleanTopic,
        message: cleanMsg,
        reply: '',
        status: 'Pending',
        repliedAt: ''
      });
      await createCollectionItem('notifications', {
        userId: selectedTeacher.id,
        title: isAnonymousMsg ? 'New Anonymous Student Question' : `New Doubt from ${user.name}`,
        message: `${cleanSub || 'Academic'}: ${cleanTopic}`,
        type: 'reply',
        link: '/faculty/messages',
        readBy: []
      });
      showToast(
        isAnonymousMsg
          ? `Anonymous question sent to ${selectedTeacher.name}!`
          : `Doubt sent to ${selectedTeacher.name}!`
      );
      setSelectedTeacher(null);
    } catch (err) {
      showToast(err?.message || 'Could not send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    const targetId = aptForm.facultyId || allFaculty[0]?.id;
    const fac = allFaculty.find((f) => f.id === targetId);
    const purpose = sanitizeMultiline(aptForm.purpose, 600);
    if (!fac || !purpose) {
      showToast('Select a faculty member and describe your appointment purpose.', 'error');
      return;
    }
    setBooking(true);
    try {
      await createCollectionItem('appointments', {
        studentId: user.id,
        studentName: user.name,
        studentRollNo: user.rollNo || '',
        facultyId: fac.id,
        facultyName: fac.name,
        date: aptForm.date,
        timeSlot: aptForm.timeSlot,
        purpose,
        status: 'Pending',
        meetingNote: ''
      });
      await createCollectionItem('notifications', {
        userId: fac.id,
        title: 'New Appointment Request',
        message: `${user.name} requested a meeting on ${aptForm.date} (${aptForm.timeSlot}).`,
        type: 'appointment',
        link: '/faculty/messages',
        readBy: []
      });
      setAptForm((prev) => ({ ...prev, purpose: '' }));
      showToast(`Appointment requested with ${fac.name}.`);
    } catch (err) {
      showToast(err?.message || 'Booking failed.', 'error');
    } finally {
      setBooking(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    const targetId = fbForm.facultyId || allFaculty[0]?.id;
    const fac = allFaculty.find((f) => f.id === targetId);
    const comment = sanitizeMultiline(fbForm.comment, 1000);
    if (!fac || !comment) {
      showToast('Select a faculty member and enter feedback comments.', 'error');
      return;
    }
    setSubmittingFb(true);
    try {
      await createCollectionItem('teacherFeedback', {
        facultyId: fac.id,
        facultyName: fac.name,
        subject: sanitizeText(fbForm.subject, 120) || fac.subject?.split(',')[0]?.trim() || 'Course Instruction',
        rating: Number(fbForm.rating) || 5,
        clarityRating: Number(fbForm.clarityRating) || 5,
        responsivenessRating: Number(fbForm.responsivenessRating) || 5,
        comment,
        isAnonymous: fbForm.isAnonymous,
        studentId: user.id
      });
      setFbForm((prev) => ({ ...prev, comment: '' }));
      showToast(`Course feedback submitted for ${fac.name}.`);
    } catch (err) {
      showToast(err?.message || 'Failed to submit feedback.', 'error');
    } finally {
      setSubmittingFb(false);
    }
  };

  if (loading) return <LoadingState message="Loading faculty interaction portal..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Interaction, Doubts & Appointments"
        subtitle="Message faculty directly, submit anonymous questions, book office-hour appointments, and share course feedback."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'messaging', label: `Direct Messaging & Doubts (${myMessages.length})`, icon: MessageSquare },
          { key: 'appointments', label: `Appointment Booking (${myAppointments.length})`, icon: CalendarClock },
          { key: 'feedback', label: `Teacher Feedback (${myFeedbacks.length})`, icon: Star }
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

      {/* TAB 1: DIRECT MESSAGING, ANONYMOUS QUESTIONS & CONVERSATION HISTORY */}
      {activeTab === 'messaging' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search faculty by name, subject, or department..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="input-field sm:w-48"
            >
              <option value="All">All Departments</option>
              {(data.departments || []).map((d) => (
                <option key={d.id} value={d.code}>
                  {d.code}
                </option>
              ))}
            </select>
          </div>

          {facultyList.length === 0 ? (
            <EmptyState title="No faculty found" description="Try adjusting your department or search filter." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {facultyList.map((teacher) => (
                <div key={teacher.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-purple-500/30 text-base font-bold text-purple-200">
                          {teacher.name?.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-white">{teacher.name}</h3>
                          <p className="text-xs text-purple-300">{teacher.designation || 'Faculty Member'}</p>
                        </div>
                      </div>
                      <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        <Building2 className="h-3 w-3" />
                        {teacher.department}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-300">
                      <p>
                        <span className="text-slate-400">Subjects:</span> {teacher.subject || 'Assigned Courses'}
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <span>{teacher.email}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{teacher.phone || 'Available via portal'}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{teacher.officeHours || 'Mon–Fri, 2:00 PM – 4:00 PM'}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openContactModal(teacher, false)}
                      className="btn-primary flex-1 text-xs py-2.5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Message / Doubt
                    </button>
                    <button
                      type="button"
                      onClick={() => openContactModal(teacher, true)}
                      className="btn-secondary text-xs py-2.5 px-3"
                      title="Ask Anonymously"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Anonymous
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Conversation History */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Conversation & Doubt History</h2>
            </div>

            {myMessages.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No messages sent yet"
                description="Select any faculty member above to submit a subject doubt or anonymous question."
              />
            ) : (
              <div className="space-y-3">
                {myMessages.map((msg) => (
                  <div key={msg.id} className="glass-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">{msg.topic}</h3>
                          {msg.isAnonymous && (
                            <span className="badge border border-slate-700 bg-navy-800 text-slate-300">
                              <EyeOff className="h-3 w-3" />
                              Anonymous
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          To: <span className="text-purple-300 font-medium">{msg.facultyName}</span> • {msg.subject} •{' '}
                          {formatDateTime(msg.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={msg.status} />
                    </div>

                    <div className="rounded-xl bg-navy-950/70 border border-slate-800/80 p-3.5 text-sm text-slate-200">
                      {msg.message}
                    </div>

                    {msg.reply ? (
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-sm text-emerald-100">
                        <p className="text-xs font-semibold text-emerald-300 mb-1">
                          Faculty Reply ({formatDateTime(msg.repliedAt)}):
                        </p>
                        <p>{msg.reply}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-300/90 italic">
                        Awaiting faculty response. You will be notified once replied.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENT BOOKING */}
      {activeTab === 'appointments' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleBookAppointment} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-blue-400" />
              Book Faculty Appointment
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Faculty Member</label>
              <select
                value={aptForm.facultyId || allFaculty[0]?.id || ''}
                onChange={(e) => setAptForm({ ...aptForm, facultyId: e.target.value })}
                className="input-field"
              >
                {allFaculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.department})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={aptForm.date}
                  onChange={(e) => setAptForm({ ...aptForm, date: e.target.value })}
                  className="input-field text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Time Slot</label>
                <select
                  value={aptForm.timeSlot}
                  onChange={(e) => setAptForm({ ...aptForm, timeSlot: e.target.value })}
                  className="input-field text-xs"
                >
                  <option value="11:00 AM – 11:30 AM">11:00 AM – 11:30 AM</option>
                  <option value="11:30 AM – 12:00 PM">11:30 AM – 12:00 PM</option>
                  <option value="02:00 PM – 02:30 PM">02:00 PM – 02:30 PM</option>
                  <option value="02:30 PM – 03:00 PM">02:30 PM – 03:00 PM</option>
                  <option value="03:30 PM – 04:00 PM">03:30 PM – 04:00 PM</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Agenda / Discussion Topic</label>
              <textarea
                rows={3}
                required
                value={aptForm.purpose}
                onChange={(e) => setAptForm({ ...aptForm, purpose: e.target.value })}
                placeholder="Project guidance, doubt clearance, or academic mentoring..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={booking} className="btn-primary w-full">
              {booking ? 'Requesting...' : 'Request Appointment'}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-bold text-white">Your Appointments ({myAppointments.length})</h2>
            {myAppointments.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No appointments booked" description="Schedule a 1-on-1 slot during faculty office hours." />
            ) : (
              myAppointments.map((apt) => (
                <div key={apt.id} className="glass-card p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{apt.facultyName}</p>
                      <p className="text-xs font-mono text-blue-300">
                        {formatDate(apt.date)} • {apt.timeSlot}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                  <p className="text-xs text-slate-300">{apt.purpose}</p>
                  {apt.meetingNote && (
                    <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                      Faculty Note: {apt.meetingNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TEACHER FEEDBACK SYSTEM */}
      {activeTab === 'feedback' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleSubmitFeedback} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-400" />
              Course & Teaching Feedback
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Faculty Member</label>
              <select
                value={fbForm.facultyId || allFaculty[0]?.id || ''}
                onChange={(e) => setFbForm({ ...fbForm, facultyId: e.target.value })}
                className="input-field"
              >
                {allFaculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
              <input
                type="text"
                value={fbForm.subject}
                onChange={(e) => setFbForm({ ...fbForm, subject: e.target.value })}
                placeholder="e.g., Operating Systems"
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'rating', label: 'Overall (1–5)' },
                { key: 'clarityRating', label: 'Clarity (1–5)' },
                { key: 'responsivenessRating', label: 'Support (1–5)' }
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">{field.label}</label>
                  <select
                    value={fbForm[field.key]}
                    onChange={(e) => setFbForm({ ...fbForm, [field.key]: Number(e.target.value) })}
                    className="input-field text-xs py-2"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} / 5</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Constructive Feedback</label>
              <textarea
                rows={3}
                required
                value={fbForm.comment}
                onChange={(e) => setFbForm({ ...fbForm, comment: e.target.value })}
                placeholder="Share what works well or suggestions for lectures and labs..."
                className="input-field"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={fbForm.isAnonymous}
                onChange={(e) => setFbForm({ ...fbForm, isAnonymous: e.target.checked })}
                className="rounded border-slate-600"
              />
              Submit feedback anonymously to faculty
            </label>
            <button type="submit" disabled={submittingFb} className="btn-primary w-full">
              {submittingFb ? 'Submitting...' : 'Submit Teacher Feedback'}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-bold text-white">Submitted Feedback History ({myFeedbacks.length})</h2>
            {myFeedbacks.length === 0 ? (
              <EmptyState icon={Star} title="No feedback submitted yet" description="Use the form on the left to evaluate a course or instructor." />
            ) : (
              myFeedbacks.map((fb) => (
                <div key={fb.id} className="glass-card p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{fb.facultyName}</p>
                      <p className="text-xs text-slate-400">
                        {fb.subject} • {fb.isAnonymous ? 'Anonymous' : 'Named'} • {formatDateTime(fb.createdAt)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-300">
                      Rating: {fb.rating}/5
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{fb.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Send Message Modal */}
      <Modal
        open={Boolean(selectedTeacher)}
        onClose={() => setSelectedTeacher(null)}
        title={`Message ${selectedTeacher?.name || ''}`}
        subtitle={`${selectedTeacher?.department || ''} • ${selectedTeacher?.email || ''}`}
      >
        <form onSubmit={handleSendMessage} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures & Algorithms"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Doubt / Topic Title</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Short summary of your doubt"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Detailed Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Explain where you are stuck or what clarification you need..."
              className="input-field"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymousMsg}
              onChange={(e) => setIsAnonymousMsg(e.target.checked)}
              className="rounded border-slate-600"
            />
            Submit anonymously (hide my name and roll number from faculty)
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setSelectedTeacher(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={sending} className="btn-primary">
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Doubt'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
