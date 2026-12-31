import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return online;
}

export function OfflineBanner() {
  const online = useOnlineStatus();
  const { t } = usePreferences();
  const [showRecovered, setShowRecovered] = useState(false);

  useEffect(() => {
    if (online) {
      setShowRecovered(true);
      const id = window.setTimeout(() => setShowRecovered(false), 3000);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [online]);

  if (online && !showRecovered) return null;

  if (online && showRecovered) {
    // Only show briefly if we want quiet recovery; avoid flashing on first mount by checking performance timing
    if (typeof performance !== 'undefined' && performance.now() < 4000) return null;
    return (
      <div
        role="status"
        aria-live="polite"
        className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2"
      >
        <div className="rounded-xl px-4 py-2 text-xs font-medium bg-[var(--sa-success-soft)] text-[var(--sa-success)] border border-[var(--sa-success)]/30 flex items-center gap-2">
          <Wifi className="w-3.5 h-3.5 shrink-0" />
          <span>{t.onlineRestored}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2"
    >
      <div className="rounded-xl px-4 py-3 text-xs bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] border border-[var(--sa-warning)]/40 flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex items-start gap-2 flex-1">
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">{t.offlineTitle}</p>
            <p className="text-[var(--sa-text-secondary)]">{t.offlineMessage}</p>
            <p className="text-[11px] text-[var(--sa-text-muted)]">{t.offlineExamPolicy}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
