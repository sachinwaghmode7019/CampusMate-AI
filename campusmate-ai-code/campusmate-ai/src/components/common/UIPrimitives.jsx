import { createPortal } from 'react-dom';
import { Loader2, Inbox, X } from 'lucide-react';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'purple', trend }) {
  const accentMap = {
    purple: 'from-indigo-500/20 to-purple-500/20 text-purple-300 border-purple-500/30',
    emerald: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/30',
    amber: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30',
    rose: 'from-rose-500/20 to-pink-500/20 text-rose-300 border-rose-500/30',
    sky: 'from-sky-500/20 to-indigo-500/20 text-sky-300 border-sky-500/30'
  };

  return (
    <div className="glass-card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentMap[accent] || accentMap.purple}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300">{trend}</div>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  let classes = 'bg-slate-700/40 text-slate-300 border border-slate-600/40';
  if (['present', 'replied', 'resolved', 'active', 'pass'].includes(normalized)) {
    classes = 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
  } else if (['pending', 'under review', 'e-book'].includes(normalized)) {
    classes = 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
  } else if (['absent', 'inactive', 'fail', 'f'].includes(normalized)) {
    classes = 'bg-rose-500/15 text-rose-300 border border-rose-500/30';
  } else if (['e-notes', 'end-semester', 'mid-semester'].includes(normalized)) {
    classes = 'bg-purple-500/15 text-purple-300 border border-purple-500/30';
  }

  return <span className={`badge ${classes}`}>{status}</span>;
}

export function LoadingState({ message = 'Loading campus data...' }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center py-16 px-4 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-purple-400 mb-3" />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description = 'No matching records found.', action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-800 border border-slate-700/80 text-slate-400 mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;
  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className={`glass-card w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden border-slate-700/80 shadow-2xl`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">{title}</h2>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
