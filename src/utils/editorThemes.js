export const EDITOR_THEME_DARK_KEY = 'nexcode_editor_theme_dark';
export const EDITOR_THEME_LIGHT_KEY = 'nexcode_editor_theme_light';

export const DARK_PRO_THEMES = [
  {
    id: 'nexcode-gruvbox-dark',
    label: 'Gruvbox Dark',
    swatch: '#1d2021',
    fg: '#ebdbb2',
    accent: '#fabd2f',
  },
  {
    id: 'nexcode-vesper',
    label: 'Vesper',
    swatch: '#181716',
    fg: '#ffffff',
    accent: '#ffc799',
  },
  {
    id: 'nexcode-monokai-warm',
    label: 'Monokai Warm',
    swatch: '#23211f',
    fg: '#f8f8f2',
    accent: '#e6db74',
  },
];

export const LIGHT_PRO_THEMES = [
  {
    id: 'nexcode-catppuccin-latte',
    label: 'Catppuccin Latte',
    swatch: '#eff1f5',
    fg: '#4c4f69',
    accent: '#8839ef',
  },
  {
    id: 'nexcode-github-light',
    label: 'GitHub Light',
    swatch: '#ffffff',
    fg: '#24292f',
    accent: '#0969da',
  },
  {
    id: 'nexcode-quiet-light',
    label: 'Quiet Light',
    swatch: '#f5f5f5',
    fg: '#333333',
    accent: '#7a3e9d',
  },
];

export function getProThemesForMode(mode) {
  return mode === 'light' ? LIGHT_PRO_THEMES : DARK_PRO_THEMES;
}

export function getStorageKeyForMode(mode) {
  return mode === 'light' ? EDITOR_THEME_LIGHT_KEY : EDITOR_THEME_DARK_KEY;
}

export function getStoredEditorTheme(mode) {
  try {
    const saved = localStorage.getItem(getStorageKeyForMode(mode));
    const valid = getProThemesForMode(mode).some((t) => t.id === saved);
    return valid ? saved : 'default';
  } catch {
    return 'default';
  }
}

export function setStoredEditorTheme(mode, themeId) {
  try {
    localStorage.setItem(getStorageKeyForMode(mode), themeId);
  } catch {
    // Ignore storage errors
  }
}

export function getEditorThemeForMode(mode, isPro, overrideThemeId) {
  const defaultTheme =
    mode === 'light' ? 'nexcode-crisp-light' : 'nexcode-warm-stone';
  if (!isPro) return defaultTheme;

  const candidate = overrideThemeId ?? getStoredEditorTheme(mode);
  const valid = getProThemesForMode(mode).some((t) => t.id === candidate);
  return valid ? candidate : defaultTheme;
}

export function getThemeMetaById(mode, themeId) {
  return getProThemesForMode(mode).find((t) => t.id === themeId) || null;
}

export function registerProEditorThemes(monaco) {
  if (!monaco?.editor) return;

  // Dark Mode Pro Themes
  monaco.editor.defineTheme('nexcode-gruvbox-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'fb4934' },
      { token: 'type', foreground: 'fabd2f' },
      { token: 'identifier', foreground: 'ebdbb2' },
      { token: 'entity.name.function', foreground: 'b8bb26' },
      { token: 'support.function', foreground: 'b8bb26' },
      { token: 'string', foreground: 'b8bb26' },
      { token: 'number', foreground: 'd3869b' },
      { token: 'comment', foreground: '928374', fontStyle: 'italic' },
      { token: 'operator', foreground: 'fe8019' },
    ],
    colors: {
      'editor.background': '#1d2021',
      'editorGutter.background': '#1d2021',
      'editor.foreground': '#ebdbb2',
      'editor.lineHighlightBackground': '#282828',
      'editorLineNumber.foreground': '#7c6f64',
      'editorLineNumber.activeForeground': '#fabd2f',
      'editor.selectionBackground': '#3c3836',
      'editorCursor.foreground': '#fabd2f',
    },
  });

  monaco.editor.defineTheme('nexcode-vesper', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'ffc799' },
      { token: 'type', foreground: 'ffc799' },
      { token: 'identifier', foreground: 'ffffff' },
      { token: 'entity.name.function', foreground: 'ffc799' },
      { token: 'support.function', foreground: 'ffc799' },
      { token: 'string', foreground: '99ffe4' },
      { token: 'number', foreground: 'ffc799' },
      { token: 'comment', foreground: 'a0a0a0', fontStyle: 'italic' },
      { token: 'operator', foreground: 'd4d4d4' },
    ],
    colors: {
      'editor.background': '#181716',
      'editorGutter.background': '#181716',
      'editor.foreground': '#ffffff',
      'editor.lineHighlightBackground': '#22201e',
      'editorLineNumber.foreground': '#6b6762',
      'editorLineNumber.activeForeground': '#ffc799',
      'editor.selectionBackground': '#35322e',
      'editorCursor.foreground': '#ffc799',
    },
  });

  monaco.editor.defineTheme('nexcode-monokai-warm', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'f97583' },
      { token: 'type', foreground: 'a6e22e' },
      { token: 'identifier', foreground: 'f8f8f2' },
      { token: 'entity.name.function', foreground: 'a6e22e' },
      { token: 'support.function', foreground: '66d9ef' },
      { token: 'string', foreground: 'e6db74' },
      { token: 'number', foreground: 'ae81ff' },
      { token: 'comment', foreground: '88846f', fontStyle: 'italic' },
      { token: 'operator', foreground: 'f97583' },
    ],
    colors: {
      'editor.background': '#23211f',
      'editorGutter.background': '#23211f',
      'editor.foreground': '#f8f8f2',
      'editor.lineHighlightBackground': '#2e2b28',
      'editorLineNumber.foreground': '#75715e',
      'editorLineNumber.activeForeground': '#e6db74',
      'editor.selectionBackground': '#49453e',
      'editorCursor.foreground': '#e6db74',
    },
  });

  // Light Mode Pro Themes
  monaco.editor.defineTheme('nexcode-catppuccin-latte', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '8839ef' },
      { token: 'type', foreground: 'df8e1d' },
      { token: 'identifier', foreground: '4c4f69' },
      { token: 'entity.name.function', foreground: '1e66f5' },
      { token: 'support.function', foreground: '1e66f5' },
      { token: 'string', foreground: '40a02b' },
      { token: 'number', foreground: 'fe640b' },
      { token: 'comment', foreground: '8c8fa1', fontStyle: 'italic' },
      { token: 'operator', foreground: '04a5e5' },
    ],
    colors: {
      'editor.background': '#eff1f5',
      'editorGutter.background': '#eff1f5',
      'editor.foreground': '#4c4f69',
      'editor.lineHighlightBackground': '#e6e9ef',
      'editorLineNumber.foreground': '#9ca0b0',
      'editorLineNumber.activeForeground': '#4c4f69',
      'editor.selectionBackground': '#ccd0da',
      'editorCursor.foreground': '#dc8a78',
    },
  });

  monaco.editor.defineTheme('nexcode-github-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'cf222e' },
      { token: 'type', foreground: '953800' },
      { token: 'identifier', foreground: '24292f' },
      { token: 'entity.name.function', foreground: '8250df' },
      { token: 'support.function', foreground: '0550ae' },
      { token: 'string', foreground: '0a3069' },
      { token: 'number', foreground: '0550ae' },
      { token: 'comment', foreground: '6e7781', fontStyle: 'italic' },
      { token: 'operator', foreground: 'cf222e' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editorGutter.background': '#ffffff',
      'editor.foreground': '#24292f',
      'editor.lineHighlightBackground': '#f6f8fa',
      'editorLineNumber.foreground': '#8c959f',
      'editorLineNumber.activeForeground': '#24292f',
      'editor.selectionBackground': '#ddf4ff',
      'editorCursor.foreground': '#0969da',
    },
  });

  monaco.editor.defineTheme('nexcode-quiet-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '7a3e9d' },
      { token: 'type', foreground: '7a3e9d' },
      { token: 'identifier', foreground: '333333' },
      { token: 'entity.name.function', foreground: 'aa3731' },
      { token: 'support.function', foreground: 'aa3731' },
      { token: 'string', foreground: '448c27' },
      { token: 'number', foreground: 'ab6526' },
      { token: 'comment', foreground: 'aaaaaa', fontStyle: 'italic' },
      { token: 'operator', foreground: '777777' },
    ],
    colors: {
      'editor.background': '#f5f5f5',
      'editorGutter.background': '#f5f5f5',
      'editor.foreground': '#333333',
      'editor.lineHighlightBackground': '#e4f6d4',
      'editorLineNumber.foreground': '#9e9e9e',
      'editorLineNumber.activeForeground': '#333333',
      'editor.selectionBackground': '#c9d0d9',
      'editorCursor.foreground': '#54494b',
    },
  });
}
