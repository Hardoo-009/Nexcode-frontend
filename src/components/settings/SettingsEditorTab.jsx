import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  Check,
  Lock,
  Moon,
  Palette,
  Sun,
} from '@phosphor-icons/react';
import useEditorPreferences from '../../hooks/useEditorPreferences';
import useTheme from '../../hooks/useTheme';
import {
  getProThemesForMode,
  getStoredEditorTheme,
  getThemeMetaById,
  setStoredEditorTheme,
} from '../../utils/editorThemes';

const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
];

const FONT_SIZES = [13, 14, 15, 16, 18];
const TAB_SIZES = [2, 4];

function buildPreviewSnippet(lang, tabSize) {
  const indent = ' '.repeat(tabSize);
  const indent2 = ' '.repeat(tabSize * 2);

  if (lang === 'java') {
    return [
      'class Solution {',
      `${indent}public int[] twoSum(int[] nums, int target) {`,
      `${indent2}Map<Integer, Integer> seen = new HashMap<>(); // fast O(1) lookup across all elements`,
      `${indent2}for (int i = 0; i < nums.length; i++) {`,
      `${indent2}${indent}int need = target - nums[i];`,
      `${indent2}${indent}if (seen.containsKey(need)) return new int[]{seen.get(need), i};`,
      `${indent2}${indent}seen.put(nums[i], i);`,
      `${indent2}}`,
      `${indent2}return new int[]{};`,
      `${indent}}`,
      '}',
    ].join('\n');
  }

  if (lang === 'javascript') {
    return [
      'function twoSum(nums, target) {',
      `${indent}const seen = new Map(); // fast O(1) lookup across all elements in the array`,
      `${indent}for (let i = 0; i < nums.length; i++) {`,
      `${indent2}const need = target - nums[i];`,
      `${indent2}if (seen.has(need)) return [seen.get(need), i];`,
      `${indent2}seen.set(nums[i], i);`,
      `${indent}}`,
      `${indent}return [];`,
      '}',
    ].join('\n');
  }

  return [
    'vector<int> twoSum(vector<int>& nums, int target) {',
    `${indent}unordered_map<int, int> seen; // fast O(1) lookup across all elements`,
    `${indent}for (int i = 0; i < (int)nums.size(); i++) {`,
    `${indent2}int need = target - nums[i];`,
    `${indent2}if (seen.count(need)) return {seen[need], i};`,
    `${indent2}seen[nums[i]] = i;`,
    `${indent}}`,
    `${indent}return {};`,
    '}',
  ].join('\n');
}

function ToggleSwitch({ id, checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <label
          htmlFor={id}
          className="block cursor-pointer font-sans text-sm font-medium text-[var(--lp-text)]"
        >
          {label}
        </label>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          {description}
        </p>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 ${
          checked
            ? 'border-[var(--lp-accent)] bg-[var(--lp-accent)]'
            : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)]'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 rounded-full shadow-sm transition-transform duration-150 ${
            checked
              ? 'translate-x-5 bg-[var(--lp-accent-fg)]'
              : 'translate-x-0 bg-[#8a8277] [[data-nexcode-theme="light"]_&]:bg-white'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsEditorTab() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const isPro = Boolean(user?.isPro);
  const { prefs, updatePref, resetPrefs } = useEditorPreferences();
  const { theme, toggleTheme } = useTheme();

  const [darkThemePref, setDarkThemePref] = useState(() =>
    getStoredEditorTheme('dark'),
  );
  const [lightThemePref, setLightThemePref] = useState(() =>
    getStoredEditorTheme('light'),
  );

  const activeMode = theme === 'light' ? 'light' : 'dark';
  const modeThemes = getProThemesForMode(activeMode);
  const activeThemePref = activeMode === 'light' ? lightThemePref : darkThemePref;
  const activeThemeMeta = isPro
    ? getThemeMetaById(activeMode, activeThemePref)
    : null;

  const handleSelectColorTheme = (nextId) => {
    if (nextId !== 'default' && !isPro) {
      toast('Exclusive editor themes are included in Nexcode Pro.', {
        action: {
          label: 'Upgrade',
          onClick: () => navigate('/pricing'),
        },
      });
      return;
    }
    if (activeMode === 'light') {
      setLightThemePref(nextId);
    } else {
      setDarkThemePref(nextId);
    }
    setStoredEditorTheme(activeMode, nextId);
  };

  const previewCode = buildPreviewSnippet(prefs.defaultLanguage, prefs.tabSize);

  return (
    <div className="space-y-5">
      {/* Editor Preferences Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
              Editor Preferences
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
              Saved locally and applied automatically to the coding workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetPrefs();
              toast.success('Editor preferences reset');
            }}
            className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
          >
            <ArrowCounterClockwise
              size={14}
              weight="duotone"
              className="transition-transform duration-200 motion-safe:group-hover:-rotate-45"
              aria-hidden="true"
            />
            <span>Reset to Defaults</span>
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Default Language */}
          <div>
            <span className="mb-2 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
              Default Language
            </span>
            <div
              role="group"
              aria-label="Default programming language"
              className="inline-flex flex-wrap items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-1"
            >
              {LANGUAGES.map((lang) => {
                const active = prefs.defaultLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updatePref('defaultLanguage', lang.id)}
                    className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                        : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size & Tab Size */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                  Font Size
                </span>
                <span className="rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--lp-text)]">
                  {prefs.fontSize}px
                </span>
              </div>
              <div
                role="group"
                aria-label="Editor font size"
                className="inline-flex flex-wrap items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-1"
              >
                {FONT_SIZES.map((size) => {
                  const active = prefs.fontSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updatePref('fontSize', size)}
                      className={`cursor-pointer rounded-[6px] px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                        active
                          ? 'bg-[var(--lp-accent)] font-semibold text-[var(--lp-accent-fg)]'
                          : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                Tab Size
              </span>
              <div
                role="group"
                aria-label="Editor tab size"
                className="inline-flex items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-1"
              >
                {TAB_SIZES.map((tab) => {
                  const active = prefs.tabSize === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updatePref('tabSize', tab)}
                      className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                          : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                      }`}
                    >
                      {tab} spaces
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="divide-y divide-[var(--lp-border)] border-t border-b border-[var(--lp-border)] py-1">
            <ToggleSwitch
              id="pref-word-wrap"
              checked={prefs.wordWrap === 'on'}
              onChange={(val) => updatePref('wordWrap', val ? 'on' : 'off')}
              label="Word Wrap"
              description="Wrap long lines at the editor viewport edge."
            />
            <ToggleSwitch
              id="pref-minimap"
              checked={prefs.minimap}
              onChange={(val) => updatePref('minimap', val)}
              label="Editor Minimap"
              description="Show a condensed code overview on the right margin."
            />
          </div>

          {/* Editor Color Theme (Mode-Specific) */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                <Palette size={14} weight="duotone" aria-hidden="true" />
                <span>
                  Editor Color Theme ({activeMode === 'light' ? 'Light' : 'Dark'})
                </span>
              </span>
              <span className="font-mono text-[11px] text-[var(--lp-text-muted)]">
                {activeThemeMeta ? activeThemeMeta.label : 'Default'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                aria-pressed={!activeThemeMeta}
                onClick={() => handleSelectColorTheme('default')}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-[8px] border px-3 py-2 text-left font-sans text-xs font-medium transition-colors ${
                  !activeThemeMeta
                    ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                    : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-[var(--lp-border)]"
                    style={{
                      backgroundColor:
                        activeMode === 'light' ? '#ffffff' : '#1c1a18',
                    }}
                  />
                  <span className="truncate">Default</span>
                </span>
                {!activeThemeMeta && (
                  <Check
                    size={12}
                    weight="bold"
                    className="shrink-0 text-[var(--lp-accent)]"
                  />
                )}
              </button>

              {modeThemes.map((t) => {
                const active = activeThemeMeta?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectColorTheme(t.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-[8px] border px-3 py-2 text-left font-sans text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                        : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 rounded-full border border-[var(--lp-border)]"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span className="truncate">{t.label}</span>
                    </span>
                    {active ? (
                      <Check
                        size={12}
                        weight="bold"
                        className="shrink-0 text-[var(--lp-accent)]"
                      />
                    ) : !isPro ? (
                      <Lock
                        size={12}
                        weight="duotone"
                        className="shrink-0 text-[var(--lp-text-muted)]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Code Preview */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                Live Preview
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
                {prefs.fontSize}px &middot; {prefs.tabSize} spaces &middot;{' '}
                {prefs.wordWrap === 'on' ? 'wrap on' : 'wrap off'}
              </span>
            </div>

            <div
              style={
                activeThemeMeta
                  ? {
                      backgroundColor: activeThemeMeta.swatch,
                      borderColor: activeThemeMeta.accent,
                    }
                  : undefined
              }
              className="ws-scroll overflow-x-auto rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4 transition-colors"
            >
              <pre
                style={{
                  fontFamily:
                    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: `${prefs.fontSize}px`,
                  lineHeight: 1.6,
                  ...(activeThemeMeta ? { color: activeThemeMeta.fg } : {}),
                }}
                className={`m-0 font-mono text-[var(--lp-text)] ${
                  prefs.wordWrap === 'on'
                    ? 'whitespace-pre-wrap break-words'
                    : 'whitespace-pre'
                }`}
              >
                <code>{previewCode}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Appearance Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
          Appearance
        </h2>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          Switch between Warm Stone Dark and Crisp Light across Nexcode.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {[
            {
              id: 'dark',
              title: 'Warm Stone Dark',
              subtitle: 'Matte charcoal canvas with warm sand accents',
              bg: '#1b1917',
              card: '#25221f',
              border: '#3c3833',
              accent: '#d4c5a3',
              text: '#f0ece6',
            },
            {
              id: 'light',
              title: 'Crisp Light',
              subtitle: 'Editorial alabaster surface with deep slate ink',
              bg: '#f8fafc',
              card: '#ffffff',
              border: '#e2e8f0',
              accent: '#1e293b',
              text: '#0f172a',
            },
          ].map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!active) toggleTheme();
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-[11px] border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)]'
                    : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)] hover:border-[var(--lp-border-hover)]'
                }`}
              >
                {/* Mini Theme Preview */}
                <div
                  className="mb-3 rounded-[8px] border p-3"
                  style={{
                    backgroundColor: item.bg,
                    borderColor: item.border,
                  }}
                >
                  <div
                    className="flex items-center justify-between rounded-[6px] border px-2.5 py-2"
                    style={{
                      backgroundColor: item.card,
                      borderColor: item.border,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span
                        className="h-2 w-16 rounded-full opacity-80"
                        style={{ backgroundColor: item.text }}
                      />
                    </div>
                    <span
                      className="h-2 w-8 rounded-full opacity-40"
                      style={{ backgroundColor: item.text }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[var(--lp-text)]">
                    {item.id === 'dark' ? (
                      <Moon size={15} weight="duotone" aria-hidden="true" />
                    ) : (
                      <Sun size={15} weight="duotone" aria-hidden="true" />
                    )}
                    <span>{item.title}</span>
                  </span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]">
                      <Check size={12} weight="bold" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
