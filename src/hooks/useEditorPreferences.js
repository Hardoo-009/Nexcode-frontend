import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'nexcode_editor_prefs';
const SYNC_EVENT = 'nexcode:editor-prefs-changed';

export const DEFAULT_EDITOR_PREFS = {
  defaultLanguage: 'cpp',
  fontSize: 14,
  tabSize: 4,
  wordWrap: 'off',
  minimap: false,
};

const VALID_LANGUAGES = ['cpp', 'java', 'javascript'];
const VALID_FONT_SIZES = [13, 14, 15, 16, 18];
const VALID_TAB_SIZES = [2, 4];

function sanitizePrefs(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_EDITOR_PREFS };
  }

  const defaultLanguage = VALID_LANGUAGES.includes(raw.defaultLanguage)
    ? raw.defaultLanguage
    : DEFAULT_EDITOR_PREFS.defaultLanguage;

  const parsedFont = Number(raw.fontSize);
  const fontSize = VALID_FONT_SIZES.includes(parsedFont)
    ? parsedFont
    : DEFAULT_EDITOR_PREFS.fontSize;

  const parsedTab = Number(raw.tabSize);
  const tabSize = VALID_TAB_SIZES.includes(parsedTab)
    ? parsedTab
    : DEFAULT_EDITOR_PREFS.tabSize;

  const wordWrap = raw.wordWrap === 'on' ? 'on' : 'off';
  const minimap = Boolean(raw.minimap);

  return {
    defaultLanguage,
    fontSize,
    tabSize,
    wordWrap,
    minimap,
  };
}

function readPrefsFromStorage() {
  if (typeof window === 'undefined') return { ...DEFAULT_EDITOR_PREFS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_EDITOR_PREFS };
    return sanitizePrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_EDITOR_PREFS };
  }
}

function writePrefsToStorage(nextPrefs) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPrefs));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: nextPrefs }));
  } catch {
    // Ignore storage quota/access errors
  }
}

export default function useEditorPreferences() {
  const [prefs, setPrefs] = useState(readPrefsFromStorage);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleSync = (event) => {
      if (event.detail) {
        setPrefs(sanitizePrefs(event.detail));
      } else {
        setPrefs(readPrefsFromStorage());
      }
    };

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        setPrefs(readPrefsFromStorage());
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updatePref = useCallback((key, value) => {
    setPrefs((prev) => {
      const next = sanitizePrefs({ ...prev, [key]: value });
      writePrefsToStorage(next);
      return next;
    });
  }, []);

  const resetPrefs = useCallback(() => {
    const next = { ...DEFAULT_EDITOR_PREFS };
    setPrefs(next);
    writePrefsToStorage(next);
  }, []);

  return { prefs, updatePref, resetPrefs };
}
