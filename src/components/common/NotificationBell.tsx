import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bell, CheckCheck, SlidersHorizontal } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { usePreferences, type NotificationPreferences } from '../../context/PreferencesContext';

type NotificationCategory = keyof NotificationPreferences;

function inferCategory(title: string, message: string): NotificationCategory {
  const txt = `${title} ${message}`.toLowerCase();
  if (txt.includes('assessment') || txt.includes('attempt') || txt.includes('score') || txt.includes('quiz')) {
    return 'assessment';
  }
  if (txt.includes('roadmap') || txt.includes('learn') || txt.includes('milestone') || txt.includes('certificate')) {
    return 'learning';
  }
  if (txt.includes('review') || txt.includes('appeal') || txt.includes('evidence') || txt.includes('flag') || txt.includes('verify')) {
    return 'review';
  }
  return 'hiring';
}

interface NotificationBellProps {
  onNavigate?: (route: '/app' | '/company' | '/reviewer' | '/admin') => void;
}

export function NotificationBell({ onNavigate }: NotificationBellProps) {
  const { db, currentUser, markNotificationRead, markAllNotificationsRead } = useDemo();
  const { notifPrefs, updateNotifPrefs } = usePreferences();
  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const scoped = useMemo(() => {
    if (!currentUser) return [];
    const list = db.notifications ?? [];
    return list
      .filter((n) => {
        if (currentUser.role === 'admin') return true;
        if (n.targetUserId) return n.targetUserId === currentUser.id;
        return n.targetRole === currentUser.role;
      })
      .map((n) => ({ ...n, category: inferCategory(n.title, n.message) }))
      .filter((n) => notifPrefs[n.category])
      .slice(0, 20);
  }, [currentUser, db.notifications, notifPrefs]);

  const unreadCount = scoped.filter((n) => !n.read).length;

  const routeForRole = (role: string): '/app' | '/company' | '/reviewer' | '/admin' => {
    if (role === 'employer') return '/company';
    if (role === 'reviewer') return '/reviewer';
    if (role === 'admin') return '/admin';
    return '/app';
  };

  if (!currentUser) return null;

  const prefEntries: Array<{ key: NotificationCategory; label: string }> = [
    { key: 'assessment', label: 'Assessments' },
    { key: 'learning', label: 'Learning & Certs' },
    { key: 'hiring', label: 'Hiring & Jobs' },
    { key: 'review', label: 'Reviews & Verify' },
  ];

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Notifications (${unreadCount} unread)`}
        className="sa-nav-btn relative inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)] cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[var(--sa-accent)] text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Activity alerts"
          className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] z-50 sa-card rounded-2xl border border-[var(--sa-border-strong)] shadow-xl overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[var(--sa-border)] flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--sa-text)]">Activity Alerts</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPrefs((v) => !v)}
                aria-label="Notification preferences"
                aria-pressed={showPrefs}
                className={`inline-flex items-center justify-center w-6 h-6 rounded-md cursor-pointer ${
                  showPrefs ? 'bg-[var(--sa-accent-soft)] text-[var(--sa-accent)]' : 'text-[var(--sa-text-muted)] hover:text-[var(--sa-text)]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </div>
          </div>

          {showPrefs && (
            <div className="px-4 py-3 border-b border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--sa-text-muted)]">
                Visible Categories (Local Preference)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {prefEntries.map((item) => (
                  <label key={item.key} className="inline-flex items-center gap-1.5 text-[11px] text-[var(--sa-text)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifPrefs[item.key]}
                      onChange={(e) => updateNotifPrefs({ [item.key]: e.target.checked })}
                      className="w-3.5 h-3.5 accent-[var(--sa-accent)]"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--sa-border)]">
            {scoped.length === 0 ? (
              <div className="p-5 text-center text-xs text-[var(--sa-text-muted)]">
                No matching notifications in this workspace.
              </div>
            ) : (
              scoped.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 transition-colors ${
                    n.read ? 'bg-[var(--sa-surface)]' : 'bg-[var(--sa-accent-soft)]/50'
                  } hover:bg-[var(--sa-surface-muted)]`}
                >
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          n.tone === 'success'
                            ? 'text-[var(--sa-success)]'
                            : n.tone === 'warning'
                              ? 'text-[var(--sa-warning)]'
                              : 'text-[var(--sa-text)]'
                        }`}
                      >
                        {n.title}
                      </span>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-[var(--sa-accent)] shrink-0 mt-1" />}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--sa-text-secondary)] leading-snug">{n.message}</p>
                  </button>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[var(--sa-text-muted)] font-mono-tabular">
                      {new Date(n.timestamp).toLocaleString()}
                    </span>
                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          onNavigate(routeForRole(n.targetRole ?? currentUser.role));
                          setOpen(false);
                        }}
                        className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer"
                      >
                        Open
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
