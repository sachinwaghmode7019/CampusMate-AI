import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  CalendarOff,
  PackageSearch,
  Calendar,
  Bell,
  MessageSquarePlus,
  Download,
  CheckCircle2,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, updateCollectionItem } from '../../services/storageService';
import { downloadAsPdf } from '../../utils/pdfGenerator';
import { formatDate, formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export default function CampusUtilities() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, settings, loading } = useCampusData([
    'leaveRequests',
    'lostFound',
    'campusEvents',
    'notifications',
    'announcements',
    'portalFeedback'
  ]);

  const [tab, setTab] = useState('idcard');

  // Leave Request
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Medical',
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    reason: ''
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  // Lost & Found
  const [lfForm, setLfForm] = useState({
    type: 'Lost',
    itemName: '',
    location: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    contactInfo: user?.rollNo || user?.email || ''
  });

  // Portal Feedback
  const [sugForm, setSugForm] = useState({
    category: 'UI/UX',
    subject: '',
    rating: 5,
    message: ''
  });

  const myLeaves = useMemo(
    () =>
      (data.leaveRequests || [])
        .filter((l) => l.studentId === user?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data.leaveRequests, user?.id]
  );

  const lostFoundList = useMemo(
    () => [...(data.lostFound || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data.lostFound]
  );

  const events = useMemo(
    () => [...(data.campusEvents || [])].sort((a, b) => String(a.date).localeCompare(String(b.date))),
    [data.campusEvents]
  );

  const myNotifications = useMemo(
    () =>
      (data.notifications || [])
        .filter((n) => n.userId === 'all' || n.userId === user?.role || n.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data.notifications, user?.id, user?.role]
  );

  const mySuggestions = useMemo(
    () =>
      (data.portalFeedback || [])
        .filter((f) => f.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data.portalFeedback, user?.id]
  );

  const handleDownloadIdCard = () => {
    downloadAsPdf({
      filename: `student-id-${(user?.rollNo || 'campusmate').toLowerCase()}.pdf`,
      title: 'OFFICIAL DIGITAL STUDENT IDENTITY CARD',
      subtitle: settings?.collegeName || 'CampusMate Institute of Technology',
      lines: [
        `Student Name : ${user?.name || ''}`,
        `Roll Number  : ${user?.rollNo || 'N/A'}`,
        `Department   : ${user?.department || 'CSE'}`,
        `Semester     : ${user?.semester || 5}`,
        `Email        : ${user?.email || ''}`,
        `Academic Yr  : ${settings?.academicYear || '2025-2026'}`,
        `Status       : VERIFIED ACTIVE STUDENT`
      ]
    });
    showToast('Downloaded Digital Student ID PDF.');
  };

  const handleSubmitLeave = async (e) => {
    e.preventDefault();
    const reason = sanitizeMultiline(leaveForm.reason, 800);
    if (!reason) return;
    setSubmittingLeave(true);
    try {
      await createCollectionItem('leaveRequests', {
        studentId: user.id,
        studentName: user.name,
        rollNo: user.rollNo || '',
        department: user.department || 'CSE',
        leaveType: leaveForm.leaveType,
        fromDate: leaveForm.fromDate,
        toDate: leaveForm.toDate,
        reason,
        status: 'Pending',
        reviewedBy: '',
        reviewNote: ''
      });
      await createCollectionItem('notifications', {
        userId: 'faculty',
        title: `Leave Application: ${user.name}`,
        message: `${leaveForm.leaveType} leave (${leaveForm.fromDate} to ${leaveForm.toDate})`,
        type: 'leave',
        link: '/faculty/assignments',
        readBy: []
      });
      setLeaveForm((prev) => ({ ...prev, reason: '' }));
      showToast('Leave application submitted for review.');
    } finally {
      setSubmittingLeave(false);
    }
  };

  const handleReportLostFound = async (e) => {
    e.preventDefault();
    const itemName = sanitizeText(lfForm.itemName, 120);
    const location = sanitizeText(lfForm.location, 120);
    if (!itemName || !location) return;
    await createCollectionItem('lostFound', {
      type: lfForm.type,
      itemName,
      location,
      date: lfForm.date,
      description: sanitizeMultiline(lfForm.description, 500),
      contactInfo: sanitizeText(lfForm.contactInfo, 100),
      reportedBy: user.id,
      reportedByName: user.name,
      status: 'Open'
    });
    setLfForm((prev) => ({ ...prev, itemName: '', location: '', description: '' }));
    showToast(`${lfForm.type} item posted to Campus Board.`);
  };

  const toggleEventRsvp = async (evt) => {
    const rsvps = evt.rsvpUserIds || [];
    const next = rsvps.includes(user.id)
      ? rsvps.filter((id) => id !== user.id)
      : [...rsvps, user.id];
    await updateCollectionItem('campusEvents', evt.id, { rsvpUserIds: next });
    showToast(rsvps.includes(user.id) ? 'RSVP cancelled.' : `RSVP confirmed for ${evt.title}!`);
  };

  const handleSubmitSuggestion = async (e) => {
    e.preventDefault();
    const subject = sanitizeText(sugForm.subject, 120);
    const message = sanitizeMultiline(sugForm.message, 1000);
    if (!subject || !message) return;
    await createCollectionItem('portalFeedback', {
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      category: sugForm.category,
      subject,
      rating: Number(sugForm.rating) || 5,
      message,
      status: 'Open',
      adminResponse: ''
    });
    setSugForm({ category: 'UI/UX', subject: '', rating: 5, message: '' });
    showToast('Feedback & suggestion submitted to Administration.');
  };

  if (loading) return <LoadingState message="Loading Smart College Utilities..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart College Utilities"
        subtitle="Digital Student ID, online leave applications, lost & found, event calendar, notifications, and campus feedback."
        actions={
          <Link to="/student/complaints" className="btn-secondary text-xs py-2">
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
            Confidential Grievance Portal
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {[
          { key: 'idcard', label: 'Digital ID Card', icon: CreditCard },
          { key: 'leave', label: `Leave Application (${myLeaves.length})`, icon: CalendarOff },
          { key: 'lostfound', label: `Lost & Found (${lostFoundList.length})`, icon: PackageSearch },
          { key: 'events', label: `Event Calendar (${events.length})`, icon: Calendar },
          { key: 'notifications', label: `Notifications (${myNotifications.length})`, icon: Bell },
          { key: 'feedback', label: 'Suggestions Portal', icon: MessageSquarePlus }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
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

      {/* TAB 1: DIGITAL STUDENT ID CARD */}
      {tab === 'idcard' && (
        <div className="max-w-lg mx-auto">
          <div className="rounded-2xl border border-blue-500/40 bg-[#0b1220] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-400">
                  {settings?.collegeName || 'CampusMate Institute of Technology'}
                </p>
                <h2 className="text-base font-bold text-white mt-0.5">DIGITAL STUDENT IDENTITY CARD</h2>
              </div>
              <span className="badge border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                ACTIVE
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold text-white border border-blue-400/50">
                {(user?.name || 'S').charAt(0)}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">{user?.name}</h3>
                <p className="font-mono text-sm text-blue-300">{user?.rollNo || 'CSE23041'}</p>
                <p className="text-xs text-slate-400">
                  {user?.department || 'CSE'} Engineering • Semester {user?.semester || 5}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4 text-xs">
              <div>
                <p className="text-slate-400">Academic Year</p>
                <p className="font-mono font-semibold text-white mt-0.5">{settings?.academicYear || '2025-2026'}</p>
              </div>
              <div>
                <p className="text-slate-400">Campus Email</p>
                <p className="font-mono text-slate-200 mt-0.5 truncate">{user?.email}</p>
              </div>
              <div>
                <p className="text-slate-400">Contact</p>
                <p className="font-mono text-slate-200 mt-0.5">{user?.phone || '+91 98765 43210'}</p>
              </div>
              <div>
                <p className="text-slate-400">Verification Token</p>
                <p className="font-mono text-blue-300 mt-0.5">CMIT-{user?.id?.toUpperCase()}</p>
              </div>
            </div>

            <button type="button" onClick={handleDownloadIdCard} className="btn-primary w-full">
              <Download className="h-4 w-4" />
              Download Official Student ID (PDF)
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ONLINE LEAVE APPLICATION */}
      {tab === 'leave' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleSubmitLeave} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold text-white">Apply for Academic / Medical Leave</h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Leave Category</label>
              <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })} className="input-field">
                <option value="Medical">Medical Leave</option>
                <option value="Academic Event">Academic / Hackathon / Competition</option>
                <option value="Personal">Personal / Family</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">From Date</label>
                <input type="date" required value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} className="input-field text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">To Date</label>
                <input type="date" required value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} className="input-field text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Reason & Supporting Details</label>
              <textarea rows={3} required value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="input-field" placeholder="Provide clear reason for absence..." />
            </div>
            <button type="submit" disabled={submittingLeave} className="btn-primary w-full">
              {submittingLeave ? 'Submitting...' : 'Submit Leave Request'}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-bold text-white">Your Leave Applications ({myLeaves.length})</h2>
            {myLeaves.length === 0 ? (
              <EmptyState icon={CalendarOff} title="No leave requests" description="Submit an application on the left if you need leave approval." />
            ) : (
              myLeaves.map((lv) => (
                <div key={lv.id} className="glass-card p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-blue-300">{lv.leaveType}</span>
                      <p className="font-mono text-xs text-white mt-0.5">{formatDate(lv.fromDate)} → {formatDate(lv.toDate)}</p>
                    </div>
                    <StatusBadge status={lv.status === 'Approved' ? 'Resolved' : lv.status === 'Rejected' ? 'Absent' : 'Pending'} />
                  </div>
                  <p className="text-xs text-slate-300">{lv.reason}</p>
                  {lv.reviewNote && (
                    <p className="rounded-lg border border-slate-800 bg-navy-950/60 px-3 py-2 text-xs text-slate-400">
                      Reviewer ({lv.reviewedBy || 'Faculty'}): {lv.reviewNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LOST & FOUND */}
      {tab === 'lostfound' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleReportLostFound} className="lg:col-span-2 glass-card p-5 space-y-3 h-fit">
            <h2 className="text-base font-bold text-white">Report Lost or Found Item</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={lfForm.type} onChange={(e) => setLfForm({ ...lfForm, type: e.target.value })} className="input-field text-xs">
                <option value="Lost">Lost Item</option>
                <option value="Found">Found Item</option>
              </select>
              <input type="date" value={lfForm.date} onChange={(e) => setLfForm({ ...lfForm, date: e.target.value })} className="input-field text-xs" />
            </div>
            <input type="text" required placeholder="Item name (e.g., Lab Coat, ID Card)" value={lfForm.itemName} onChange={(e) => setLfForm({ ...lfForm, itemName: e.target.value })} className="input-field" />
            <input type="text" required placeholder="Location (e.g., Library Floor 2)" value={lfForm.location} onChange={(e) => setLfForm({ ...lfForm, location: e.target.value })} className="input-field" />
            <input type="text" placeholder="Contact / Room Info" value={lfForm.contactInfo} onChange={(e) => setLfForm({ ...lfForm, contactInfo: e.target.value })} className="input-field" />
            <textarea rows={2} placeholder="Identifying details..." value={lfForm.description} onChange={(e) => setLfForm({ ...lfForm, description: e.target.value })} className="input-field" />
            <button type="submit" className="btn-primary w-full">Post to Lost & Found</button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {lostFoundList.map((item) => (
              <div key={item.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`badge ${item.type === 'Lost' ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300' : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'}`}>
                      {item.type}
                    </span>
                    <span className="font-mono text-slate-400">{formatDate(item.date)}</span>
                    <StatusBadge status={item.status === 'Resolved' ? 'Resolved' : 'Pending'} />
                  </div>
                  <h3 className="font-semibold text-white">{item.itemName}</h3>
                  <p className="text-xs text-slate-400">Location: {item.location} • Contact: {item.contactInfo}</p>
                  {item.description && <p className="text-xs text-slate-300">{item.description}</p>}
                </div>
                {item.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => updateCollectionItem('lostFound', item.id, { status: 'Resolved' })}
                    className="btn-secondary text-xs py-1.5 px-3 shrink-0"
                  >
                    Mark Claimed
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COLLEGE EVENT CALENDAR */}
      {tab === 'events' && (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((evt) => {
            const going = (evt.rsvpUserIds || []).includes(user?.id);
            return (
              <div key={evt.id} className="glass-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">{evt.category}</span>
                    <span className="font-mono text-blue-300">{formatDate(evt.date)} • {evt.time}</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{evt.title}</h3>
                  <p className="text-xs text-slate-400">Venue: {evt.venue} • Organizer: {evt.organizer}</p>
                  <p className="text-xs text-slate-300">{evt.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                  <span className="font-mono text-xs text-slate-400">{(evt.rsvpUserIds || []).length} registered</span>
                  <button type="button" onClick={() => toggleEventRsvp(evt)} className={going ? 'btn-secondary text-xs py-1.5' : 'btn-primary text-xs py-1.5'}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {going ? 'Registered (Cancel)' : 'RSVP Event'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: CENTRALIZED NOTIFICATION CENTER & ANNOUNCEMENTS */}
      {tab === 'notifications' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card p-5 space-y-3">
            <h2 className="text-base font-bold text-white">College Announcements</h2>
            {(data.announcements || []).map((ann) => (
              <div key={ann.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">{ann.category} • {ann.priority}</span>
                  <span className="font-mono text-slate-500">{formatDateTime(ann.createdAt)}</span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{ann.title}</h3>
                <p className="text-xs text-slate-300">{ann.content}</p>
                <p className="text-[11px] text-slate-500">By {ann.postedByName}</p>
              </div>
            ))}
          </div>

          <div className="glass-card p-5 space-y-3">
            <h2 className="text-base font-bold text-white">Your Activity Notifications</h2>
            {myNotifications.map((n) => {
              const isRead = (n.readBy || []).includes(user?.id);
              return (
                <div key={n.id} className={`rounded-xl border border-slate-800 p-4 flex items-start justify-between gap-3 ${!isRead ? 'bg-blue-500/5 border-l-2 border-l-blue-500' : 'bg-navy-950/60'}`}>
                  <div>
                    <p className="text-xs font-bold text-white">{n.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{n.message}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-1">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!isRead && (
                    <button
                      type="button"
                      onClick={() => updateCollectionItem('notifications', n.id, { readBy: [...(n.readBy || []), user.id] })}
                      className="btn-secondary text-[11px] py-1 px-2.5 shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: FEEDBACK & SUGGESTIONS PORTAL */}
      {tab === 'feedback' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleSubmitSuggestion} className="lg:col-span-2 glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold text-white">Campus Suggestions & Portal Feedback</h2>
            <select value={sugForm.category} onChange={(e) => setSugForm({ ...sugForm, category: e.target.value })} className="input-field">
              <option value="UI/UX">Portal UI/UX</option>
              <option value="Academics">Academics & Resources</option>
              <option value="Utilities">Campus Utilities</option>
              <option value="Feature Request">Feature Request</option>
            </select>
            <input type="text" required placeholder="Suggestion subject" value={sugForm.subject} onChange={(e) => setSugForm({ ...sugForm, subject: e.target.value })} className="input-field" />
            <textarea rows={3} required placeholder="Describe your suggestion..." value={sugForm.message} onChange={(e) => setSugForm({ ...sugForm, message: e.target.value })} className="input-field" />
            <button type="submit" className="btn-primary w-full">Submit Suggestion</button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-base font-bold text-white">Your Submissions ({mySuggestions.length})</h2>
            {mySuggestions.map((s) => (
              <div key={s.id} className="glass-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-300">{s.category}</span>
                  <StatusBadge status={s.status === 'Implemented' ? 'Resolved' : 'Pending'} />
                </div>
                <p className="font-semibold text-white text-sm">{s.subject}</p>
                <p className="text-xs text-slate-300">{s.message}</p>
                {s.adminResponse && (
                  <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-200">
                    Admin Response: {s.adminResponse}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
