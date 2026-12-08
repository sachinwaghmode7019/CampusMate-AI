import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, AlertTriangle, Calendar, FileCheck2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampusData } from '../../hooks/useCampusData';
import { updateCollectionItem } from '../../services/storageService';
import { calculateAttendanceSummary, formatDate, formatDateTime } from '../../utils/validators';
import { getLocalDateKey } from '../../utils/assessmentUtils';

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, settings } = useCampusData(
    ['notifications', 'attendance', 'assignments', 'assignmentSubmissions', 'assessments'],
    true
  );
  const [open, setOpen] = useState(false);

  const dynamicAlerts = useMemo(() => {
    if (user?.role !== 'student') return [];
    const alerts = [];
    const reqPct = settings?.requiredAttendancePct || 75;
    const myAtt = (data.attendance || []).filter((a) => a.studentId === user?.id);
    const attSummary = calculateAttendanceSummary(myAtt, reqPct);
    if (attSummary.isBelowThreshold) {
      alerts.push({
        id: 'dyn-att-alert',
        title: `Attendance Alert (${attSummary.percentage}%)`,
        message: `Overall attendance is below the required ${reqPct}% threshold.`,
        type: 'attendance',
        link: '/student/attendance',
        isDynamic: true,
        createdAt: new Date().toISOString()
      });
    }

    const mySubIds = new Set(
      (data.assignmentSubmissions || []).filter((s) => s.studentId === user?.id).map((s) => s.assignmentId)
    );
    (data.assignments || [])
      .filter((a) => a.status !== 'Closed' && !mySubIds.has(a.id) && (!user?.department || a.department === user.department || a.department === 'All'))
      .slice(0, 2)
      .forEach((a) => {
        alerts.push({
          id: `dyn-asgn-${a.id}`,
          title: `Assignment Deadline: ${a.subject}`,
          message: `"${a.title}" is due on ${formatDate(a.dueDate)}.`,
          type: 'assignment',
          link: '/student/assignments',
          isDynamic: true,
          createdAt: a.createdAt || new Date().toISOString()
        });
      });

    const todayKey = getLocalDateKey(new Date());
    (data.assessments || [])
      .filter((asm) => asm.scheduledDate > todayKey || asm.status === 'Scheduled')
      .slice(0, 1)
      .forEach((asm) => {
        alerts.push({
          id: `dyn-exam-${asm.id}`,
          title: `Upcoming Exam: ${asm.subject}`,
          message: `${asm.title} scheduled for ${formatDate(asm.scheduledDate)}.`,
          type: 'exam',
          link: '/student/assessments',
          isDynamic: true,
          createdAt: asm.createdAt || new Date().toISOString()
        });
      });

    return alerts;
  }, [user, settings?.requiredAttendancePct, data.attendance, data.assignments, data.assignmentSubmissions, data.assessments]);

  const myNotifications = useMemo(() => {
    const list = data.notifications || [];
    return list
      .filter(
        (n) =>
          n.userId === 'all' ||
          n.userId === user?.role ||
          n.userId === user?.id
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.notifications, user?.id, user?.role]);

  const combined = [...dynamicAlerts, ...myNotifications];

  const unreadCount = useMemo(
    () =>
      dynamicAlerts.length +
      myNotifications.filter((n) => !(n.readBy || []).includes(user?.id)).length,
    [dynamicAlerts.length, myNotifications, user?.id]
  );

  const markRead = async (notif) => {
    if (!notif.isDynamic && user?.id) {
      const readBy = notif.readBy || [];
      if (!readBy.includes(user.id)) {
        await updateCollectionItem('notifications', notif.id, {
          readBy: [...readBy, user.id]
        });
      }
    }
    setOpen(false);
    if (notif.link) navigate(notif.link);
  };

  const markAllRead = async () => {
    if (!user?.id) return;
    const unread = myNotifications.filter((n) => !(n.readBy || []).includes(user.id));
    await Promise.all(
      unread.map((n) =>
        updateCollectionItem('notifications', n.id, {
          readBy: [...(n.readBy || []), user.id]
        })
      )
    );
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-navy-900/90 text-slate-300 hover:border-blue-500/50 hover:text-white transition-colors"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-800 bg-navy-900 shadow-2xl z-40 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-white">Notification Center</p>
                <p className="text-[11px] text-slate-400">{unreadCount} active alert(s)</p>
              </div>
              {myNotifications.some((n) => !(n.readBy || []).includes(user?.id)) && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
              {combined.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">No notifications yet.</p>
              ) : (
                combined.slice(0, 10).map((n) => {
                  const isRead = !n.isDynamic && (n.readBy || []).includes(user?.id);
                  const AlertIcon =
                    n.type === 'attendance'
                      ? AlertTriangle
                      : n.type === 'assignment'
                      ? FileCheck2
                      : Calendar;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markRead(n)}
                      className={`w-full text-left px-4 py-3 transition-colors hover:bg-navy-800/60 ${
                        !isRead ? 'bg-blue-500/5 border-l-2 border-l-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white truncate">
                          {n.isDynamic && <AlertIcon className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                          <span className="truncate">{n.title}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          {n.isDynamic ? 'Live Alert' : formatDateTime(n.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 line-clamp-2">{n.message}</p>
                    </button>
                  );
                })
              )}
            </div>

            {user?.role === 'student' && (
              <div className="border-t border-slate-800 px-4 py-2.5 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/student/utilities');
                  }}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  Open Full Notification Center
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
