import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { UI_STRINGS, type UiStrings } from '../data/i18n';
import type { SupportedLanguage } from '../types/domain';

export type TextSizeMode = 'normal' | 'lg' | 'xl';

export interface NotificationPreferences {
  assessment: boolean;
  learning: boolean;
  hiring: boolean;
  review: boolean;
}

export interface AccessibilityPreferences {
  textSize: TextSizeMode;
  highContrast: boolean;
  reducedMotion: boolean;
  simplifiedMode: boolean;
}

interface StoredPreferences {
  language: SupportedLanguage;
  a11y: AccessibilityPreferences;
  notifPrefs: NotificationPreferences;
}

const PREFS_STORAGE_KEY = 'skill_aegis_preferences_v1';

const DEFAULT_PREFS: StoredPreferences = {
  language: 'en',
  a11y: {
    textSize: 'normal',
    highContrast: false,
    reducedMotion: false,
    simplifiedMode: false,
  },
  notifPrefs: {
    assessment: true,
    learning: true,
    hiring: true,
    review: true,
  },
};

function loadPreferences(): StoredPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
    const lang: SupportedLanguage =
      parsed.language === 'hi' || parsed.language === 'mr' ? parsed.language : 'en';
    const textSize: TextSizeMode =
      parsed.a11y?.textSize === 'lg' || parsed.a11y?.textSize === 'xl' ? parsed.a11y.textSize : 'normal';
    return {
      language: lang,
      a11y: {
        textSize,
        highContrast: Boolean(parsed.a11y?.highContrast),
        reducedMotion: Boolean(parsed.a11y?.reducedMotion),
        simplifiedMode: Boolean(parsed.a11y?.simplifiedMode),
      },
      notifPrefs: {
        assessment: parsed.notifPrefs?.assessment ?? true,
        learning: parsed.notifPrefs?.learning ?? true,
        hiring: parsed.notifPrefs?.hiring ?? true,
        review: parsed.notifPrefs?.review ?? true,
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

interface PreferencesContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: UiStrings;
  a11y: AccessibilityPreferences;
  updateA11y: (patch: Partial<AccessibilityPreferences>) => void;
  resetA11y: () => void;
  notifPrefs: NotificationPreferences;
  updateNotifPrefs: (patch: Partial<NotificationPreferences>) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPreferences>(() => loadPreferences());

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [prefs]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = prefs.language;
    root.classList.toggle('a11y-text-lg', prefs.a11y.textSize === 'lg');
    root.classList.toggle('a11y-text-xl', prefs.a11y.textSize === 'xl');
    root.classList.toggle('a11y-high-contrast', prefs.a11y.highContrast);
    root.classList.toggle('a11y-reduced-motion', prefs.a11y.reducedMotion);
    root.classList.toggle('a11y-simplified', prefs.a11y.simplifiedMode);
  }, [prefs.language, prefs.a11y]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language: prefs.language,
      setLanguage: (language) => setPrefs((prev) => ({ ...prev, language })),
      t: UI_STRINGS[prefs.language],
      a11y: prefs.a11y,
      updateA11y: (patch) => setPrefs((prev) => ({ ...prev, a11y: { ...prev.a11y, ...patch } })),
      resetA11y: () => setPrefs((prev) => ({ ...prev, a11y: DEFAULT_PREFS.a11y })),
      notifPrefs: prefs.notifPrefs,
      updateNotifPrefs: (patch) =>
        setPrefs((prev) => ({ ...prev, notifPrefs: { ...prev.notifPrefs, ...patch } })),
    }),
    [prefs],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}
