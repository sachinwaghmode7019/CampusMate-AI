import { useMemo, useState } from 'react';
import { MessageSquare, Send, CalendarClock, Star, EyeOff, Megaphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, updateCollectionItem } from '../../services/storageService';
import { sanitizeMultiline, sanitizeText, formatDate, formatDateTime } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

export default function FacultyMessages() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['messages', 'appointments', 'teacherFeedback']);

  const [tab, setTab] = useState('doubts');
  const [filter, setFilter] = useState('All');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [updateOpen, setUpdateOpen] = useState(false);
  const [updateForm, setUpdateForm] = useState({ title: '', content: '' });

  const myMessages = useMemo(() => {
    return (data.messages || [])
      .filter((m) => m.facultyId === user?.id)
      .filter((m) => filter === 'All' || m.status === filter)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.messages, user?.id, filter]);

  const myAppointments = useMemo(() => {
    return (data.appointments || [])
      .filter((a) => a.facultyId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.appointments, user?.id]);

  const myFeedbacks = useMemo(() => {
    return (data.teacherFeedback || [])
      .filter((f) => f.facultyId === user?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.teacherFeedback, user?.id]);

  const handleReply = async (msg) => {
    const cleanReply = sanitizeMultiline(replyDrafts[msg.id] ?? msg.reply ?? '', 2500);
    if (!cleanReply) {
      showToast('Please type a response before sending.', 'error');
      return;
    }

    setSavingId(msg.id);
    try {
      await updateCollectionItem('messages', msg.id, {
        reply: cleanReply,
        status: 'Replied',
        repliedAt: new Date().toISOString()
      });
      await createCollectionItem('notifications', {
        userId: msg.studentId,
        title: `Reply from ${user.name}`,
        message: `Answered your doubt: "${msg.topic}"`,
        type: 'reply',
        link: '/student/teachers',
        readBy: []
      });
      showToast(`Reply sent to ${msg.isAnonymous ? 'Anonymous Student' : msg.studentName}!`);
    } catch (err) {
      showToast(err?.message || 'Failed to send reply.', 'error');
    } finally {
      setSavingId('');
    }
  };

  const handleAppointmentStatus = async (apt, status) => {
    const note = sanitizeText(noteDrafts[apt.id] ?? apt.meetingNote ?? '', 250);
    await updateCollectionItem('appointments', apt.id, {
      status,
      meetingNote: note || `${status} by ${user.name}`
    });
    await createCollectionItem('notifications', {
      userId: apt.studentId,
      title: `Appointment ${status}`,
      message: `${user.name} marked your ${apt.date} (${apt.timeSlot}) appointment as ${status}.`,
      type: 'appointment',
      link: '/student/teachers',
      readBy: []
    });
    showToast(`Appointment marked ${status}.`);
  };

  if (loading) return <LoadingState message="Loading student doubts, appointments & feedback..." />;

  const avgRating = myFeedbacks.length
    ? (myFeedbacks.reduce((s, f) => s + (Number(f.rating) || 0), 0) / myFeedbacks.length).toFixed(1)
    : '—';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doubts, Appointments & Student Feedback"
        subtitle="Answer direct and anonymous student doubts, manage 1-on-1 appointments, and review course feedback."
        actions={
          <button type="button" onClick={() => setUpdateOpen(true)} className="btn-primary text-xs py-2">
            <Megaphone className="h-3.5 w-3.5" />
            Share Class Update
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'doubts', label: `Student Doubts (${myMessages.length})`, icon: MessageSquare },
            { key: 'appointments', label: `Appointments (${myAppointments.length})`, icon: CalendarClock },
            { key: 'feedback', label: `Course Feedback (${myFeedbacks.length})`, icon: Star }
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

        {tab === 'doubts' && (
          <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-900 p-1">
            {['All', 'Pending', 'Replied'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  filter === item ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: DOUBTS */}
      {tab === 'doubts' && (
        myMessages.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No messages in this view" description="Student doubts addressed to you will appear here." />
        ) : (
          <div className="space-y-4">
            {myMessages.map((msg) => (
              <div key={msg.id} className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white">{msg.topic}</h3>
                      {msg.isAnonymous && (
                        <span className="badge border border-slate-700 bg-navy-800 text-slate-300">
                          <EyeOff className="h-3 w-3" />
                          Anonymous Question
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      From:{' '}
                      <span className="text-purple-300 font-medium">
                        {msg.isAnonymous ? 'Anonymous Student' : `${msg.studentName} (${msg.studentRollNo || 'Student'})`}
                      </span>{' '}
                      • {msg.subject} • {formatDateTime(msg.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={msg.status} />
                </div>

                <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-sm text-slate-200">
                  {msg.message}
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-medium text-slate-300">
                    {msg.reply ? 'Update Faculty Reply' : 'Write Faculty Reply'}
                  </label>
                  <textarea
                    rows={3}
                    value={replyDrafts[msg.id] !== undefined ? replyDrafts[msg.id] : msg.reply || ''}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [msg.id]: e.target.value })}
                    placeholder="Provide a clear explanation or guidance..."
                    className="input-field"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingId === msg.id}
                      onClick={() => handleReply(msg)}
                      className="btn-primary text-xs py-2"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {savingId === msg.id ? 'Sending...' : msg.reply ? 'Update Reply' : 'Send Reply'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* TAB 2: APPOINTMENTS */}
      {tab === 'appointments' && (
        myAppointments.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No appointment requests" description="Student office-hour booking requests will appear here." />
        ) : (
          <div className="space-y-3">
            {myAppointments.map((apt) => (
              <div key={apt.id} className="glass-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-white">{apt.studentName} ({apt.studentRollNo})</p>
                    <p className="text-xs font-mono text-blue-300">{formatDate(apt.date)} • {apt.timeSlot}</p>
                  </div>
                  <StatusBadge status={apt.status === 'Approved' ? 'Resolved' : apt.status === 'Declined' ? 'Absent' : 'Pending'} />
                </div>
                <p className="text-xs text-slate-300">{apt.purpose}</p>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Room / meeting note..."
                    value={noteDrafts[apt.id] !== undefined ? noteDrafts[apt.id] : apt.meetingNote || ''}
                    onChange={(e) => setNoteDrafts({ ...noteDrafts, [apt.id]: e.target.value })}
                    className="input-field py-1.5 text-xs flex-1 min-w-[200px]"
                  />
                  <button type="button" onClick={() => handleAppointmentStatus(apt, 'Approved')} className="btn-primary text-xs py-1.5 px-3">Approve</button>
                  <button type="button" onClick={() => handleAppointmentStatus(apt, 'Completed')} className="btn-secondary text-xs py-1.5 px-3">Complete</button>
                  <button type="button" onClick={() => handleAppointmentStatus(apt, 'Declined')} className="btn-danger text-xs py-1.5 px-3">Decline</button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* TAB 3: COURSE FEEDBACK */}
      {tab === 'feedback' && (
        <div className="space-y-4">
          <div className="glass-card p-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Average Student Rating</span>
            <span className="font-mono text-xl font-bold text-amber-300">{avgRating} / 5.0</span>
          </div>
          {myFeedbacks.length === 0 ? (
            <EmptyState icon={Star} title="No feedback yet" description="Course evaluations submitted by students will appear here." />
          ) : (
            <div className="space-y-3">
              {myFeedbacks.map((fb) => (
                <div key={fb.id} className="glass-card p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-blue-300">{fb.subject}</span>
                    <span className="font-mono font-bold text-amber-300">Overall: {fb.rating}/5 • Clarity: {fb.clarityRating}/5</span>
                  </div>
                  <p className="text-xs text-slate-300">{fb.comment}</p>
                  <p className="text-[11px] text-slate-500">Submitted {formatDateTime(fb.createdAt)} • {fb.isAnonymous ? 'Anonymous' : 'Verified Student'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal open={updateOpen} onClose={() => setUpdateOpen(false)} title="Share Important Update with Students">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const title = sanitizeText(updateForm.title, 140);
            const content = sanitizeMultiline(updateForm.content, 1000);
            if (!title || !content) return;
            await createCollectionItem('announcements', {
              title,
              category: 'Academic',
              targetRole: 'student',
              department: user?.department || 'All',
              priority: 'Important',
              content,
              postedBy: user.id,
              postedByName: user.name
            });
            await createCollectionItem('notifications', {
              userId: 'student',
              title: `Class Update from ${user.name}`,
              message: title,
              type: 'announcement',
              link: '/student/utilities',
              readBy: []
            });
            setUpdateForm({ title: '', content: '' });
            setUpdateOpen(false);
            showToast('Class update shared with students!');
          }}
          className="space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Update title (e.g., Extra OS Revision Session)"
            value={updateForm.title}
            onChange={(e) => setUpdateForm({ ...updateForm, title: e.target.value })}
            className="input-field"
          />
          <textarea
            rows={4}
            required
            placeholder="Important details, schedule, or exam instructions..."
            value={updateForm.content}
            onChange={(e) => setUpdateForm({ ...updateForm, content: e.target.value })}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUpdateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Broadcast Update</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
